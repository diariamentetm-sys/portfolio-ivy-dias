import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { isSupabaseConfigured } from "../lib/supabase";
import {
  fetchSiteContentFromSupabase,
  persistSiteContentToSupabase,
  incrementBlogPostViews,
  adjustBlogPostLikes,
} from "./supabaseContent";
import { mergeSeedProjects } from "../data/seedProjects";
import { seedBlogPosts } from "./blog";
import {
  ADMIN_SESSION_KEY,
  createEmptyBlogPost,
  createEmptyProject,
  loadSiteContent,
  mergeBlogPosts,
  saveSiteContent,
  blogViewSessionKey,
  readLikedPostIds,
  writeLikedPostIds,
  type BlogPost,
  type ManagedProject,
  type SiteContent,
} from "./siteContent";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

type ContentContextValue = {
  content: SiteContent;
  isAdmin: boolean;
  isSyncing: boolean;
  saveStatus: SaveStatus;
  saveError: string;
  contentError: string;
  login: (password: string) => boolean;
  logout: () => void;
  updateContent: (updater: (current: SiteContent) => SiteContent) => void;
  addProject: () => ManagedProject;
  updateProject: (project: ManagedProject) => void;
  removeProject: (id: string) => void;
  addBlogPost: () => BlogPost;
  updateBlogPost: (post: BlogPost) => void;
  removeBlogPost: (id: string) => void;
  recordBlogView: (postId: string) => void;
  toggleBlogLike: (postId: string) => boolean;
  saveNow: () => Promise<boolean>;
};

const ContentContext = createContext<ContentContextValue | null>(null);

const ADMIN_PASSWORD =
  import.meta.env.VITE_ADMIN_PASSWORD?.toString() || "ivy-admin";

const REMOTE_DEBOUNCE_MS = 700;

function readAdminSession() {
  try {
    return localStorage.getItem(ADMIN_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(() => loadSiteContent());
  const [isAdmin, setIsAdmin] = useState(() => readAdminSession());
  const [isSyncing, setIsSyncing] = useState(false);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const [saveError, setSaveError] = useState("");
  const [contentError, setContentError] = useState("");

  const contentRef = useRef(content);
  const debounceRef = useRef<number | null>(null);
  const persistSeq = useRef(0);

  useEffect(() => {
    contentRef.current = content;
  }, [content]);

  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      if (!isSupabaseConfigured) return;
      setIsSyncing(true);
      try {
        const remote = await fetchSiteContentFromSupabase();
        if (!cancelled && !remote) {
          setContentError("catalog-unavailable");
        }
        if (!cancelled && remote) {
          setContentError("");
          const { projects, addedCount } = mergeSeedProjects(remote.projects);
          const localBlog = contentRef.current.blogPosts;
          const blogPosts = mergeBlogPosts(remote.blogPosts).map((post) => {
            const local = localBlog.find((item) => item.id === post.id);
            if (!local) return post;
            return {
              ...post,
              views: Math.max(post.views || 0, local.views || 0),
              likes: Math.max(post.likes || 0, local.likes || 0),
            };
          });
          const merged = {
            ...remote,
            projects,
            blogPosts,
          };
          setContent(merged);
          saveSiteContent(merged);

          const blogNeedsSync = seedBlogPosts.some((seed) => {
            const remotePost = (remote.blogPosts ?? []).find(
              (post) => post.id === seed.id,
            );
            return (
              !remotePost ||
              remotePost.status !== "published" ||
              remotePost.slug !== seed.slug ||
              remotePost.pt.excerpt !== seed.pt.excerpt ||
              remotePost.pt.title !== seed.pt.title
            );
          });

          if (addedCount > 0 || blogNeedsSync) {
            void persistSiteContentToSupabase(merged);
          }
        }
      } catch {
        if (!cancelled) setContentError("catalog-unavailable");
      } finally {
        if (!cancelled) setIsSyncing(false);
      }
    }

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, []);

  const persistRemote = useCallback(async (next: SiteContent) => {
    if (!isSupabaseConfigured) {
      setSaveStatus("saved");
      setSaveError("");
      window.setTimeout(() => setSaveStatus("idle"), 1600);
      return true;
    }

    const seq = ++persistSeq.current;
    setSaveStatus("saving");
    setSaveError("");

    const result = await persistSiteContentToSupabase(next);
    if (seq !== persistSeq.current) return false;

    if (!result.ok) {
      setSaveStatus("error");
      setSaveError(result.error);
      console.error("Failed to sync with Supabase:", result.error);
      return false;
    }

    setSaveStatus("saved");
    setSaveError("");
    window.setTimeout(() => {
      if (persistSeq.current === seq) setSaveStatus("idle");
    }, 1600);
    return true;
  }, []);

  const scheduleRemotePersist = useCallback(
    (next: SiteContent) => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
      debounceRef.current = window.setTimeout(() => {
        void persistRemote(next);
      }, REMOTE_DEBOUNCE_MS);
    },
    [persistRemote],
  );

  const applyLocal = useCallback(
    (next: SiteContent, options?: { syncRemote?: boolean }) => {
      contentRef.current = next;
      setContent(next);
      saveSiteContent(next);
      if (options?.syncRemote !== false) {
        scheduleRemotePersist(next);
      }
    },
    [scheduleRemotePersist],
  );

  const updateContent = useCallback(
    (updater: (current: SiteContent) => SiteContent) => {
      applyLocal(updater(contentRef.current));
    },
    [applyLocal],
  );

  const login = useCallback((password: string) => {
    if (password !== ADMIN_PASSWORD) return false;
    localStorage.setItem(ADMIN_SESSION_KEY, "1");
    setIsAdmin(true);
    return true;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(ADMIN_SESSION_KEY);
    setIsAdmin(false);
  }, []);

  const addProject = useCallback(() => {
    const project = createEmptyProject();
    const created = {
      ...project,
      n: String(5 + contentRef.current.projects.length).padStart(2, "0"),
    };
    applyLocal({
      ...contentRef.current,
      projects: [...contentRef.current.projects, created],
    });
    return created;
  }, [applyLocal]);

  const updateProject = useCallback(
    (project: ManagedProject) => {
      applyLocal({
        ...contentRef.current,
        projects: contentRef.current.projects.map((item) =>
          item.id === project.id ? project : item,
        ),
      });
    },
    [applyLocal],
  );

  const removeProject = useCallback(
    (id: string) => {
      applyLocal({
        ...contentRef.current,
        projects: contentRef.current.projects.filter((item) => item.id !== id),
      });
    },
    [applyLocal],
  );

  const addBlogPost = useCallback(() => {
    const post = createEmptyBlogPost();
    applyLocal({
      ...contentRef.current,
      blogPosts: [post, ...contentRef.current.blogPosts],
    });
    return post;
  }, [applyLocal]);

  const updateBlogPost = useCallback(
    (post: BlogPost) => {
      applyLocal({
        ...contentRef.current,
        blogPosts: contentRef.current.blogPosts.map((item) =>
          item.id === post.id ? post : item,
        ),
      });
    },
    [applyLocal],
  );

  const removeBlogPost = useCallback(
    (id: string) => {
      applyLocal({
        ...contentRef.current,
        blogPosts: contentRef.current.blogPosts.filter((item) => item.id !== id),
      });
    },
    [applyLocal],
  );

  const recordBlogView = useCallback(
    (postId: string) => {
      try {
        const key = blogViewSessionKey(postId);
        if (sessionStorage.getItem(key) === "1") return;
        sessionStorage.setItem(key, "1");
      } catch {
        // Ignore sessionStorage failures and still count once per call site.
      }

      applyLocal({
        ...contentRef.current,
        blogPosts: contentRef.current.blogPosts.map((item) =>
          item.id === postId
            ? { ...item, views: (item.views || 0) + 1 }
            : item,
        ),
      });

      void incrementBlogPostViews(postId).then((result) => {
        if (!result.ok || result.views == null) return;
        const current = contentRef.current.blogPosts.find(
          (item) => item.id === postId,
        );
        if (!current || current.views >= result.views) return;
        applyLocal(
          {
            ...contentRef.current,
            blogPosts: contentRef.current.blogPosts.map((item) =>
              item.id === postId ? { ...item, views: result.views! } : item,
            ),
          },
          { syncRemote: false },
        );
      });
    },
    [applyLocal],
  );

  const toggleBlogLike = useCallback(
    (postId: string) => {
      const liked = readLikedPostIds();
      const alreadyLiked = liked.has(postId);
      if (alreadyLiked) {
        liked.delete(postId);
      } else {
        liked.add(postId);
      }
      writeLikedPostIds(liked);

      const delta: 1 | -1 = alreadyLiked ? -1 : 1;

      applyLocal({
        ...contentRef.current,
        blogPosts: contentRef.current.blogPosts.map((item) => {
          if (item.id !== postId) return item;
          const nextLikes = alreadyLiked
            ? Math.max(0, (item.likes || 0) - 1)
            : (item.likes || 0) + 1;
          return { ...item, likes: nextLikes };
        }),
      });

      void adjustBlogPostLikes(postId, delta).then((result) => {
        if (!result.ok || result.likes == null) return;
        applyLocal(
          {
            ...contentRef.current,
            blogPosts: contentRef.current.blogPosts.map((item) =>
              item.id === postId ? { ...item, likes: result.likes! } : item,
            ),
          },
          { syncRemote: false },
        );
      });

      return !alreadyLiked;
    },
    [applyLocal],
  );

  const saveNow = useCallback(async () => {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    return persistRemote(contentRef.current);
  }, [persistRemote]);

  const value = useMemo(
    () => ({
      content,
      isAdmin,
      isSyncing,
      saveStatus,
      saveError,
      contentError,
      login,
      logout,
      updateContent,
      addProject,
      updateProject,
      removeProject,
      addBlogPost,
      updateBlogPost,
      removeBlogPost,
      recordBlogView,
      toggleBlogLike,
      saveNow,
    }),
    [
      content,
      isAdmin,
      isSyncing,
      saveStatus,
      saveError,
      contentError,
      login,
      logout,
      updateContent,
      addProject,
      updateProject,
      removeProject,
      addBlogPost,
      updateBlogPost,
      removeBlogPost,
      recordBlogView,
      toggleBlogLike,
      saveNow,
    ],
  );

  return (
    <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
  );
}

export function useContent() {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error("useContent must be used within ContentProvider");
  }
  return context;
}
