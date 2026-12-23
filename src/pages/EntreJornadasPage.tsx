import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BlogEngagement } from "../components/blog/BlogEngagement";
import { SeoHead } from "../components/seo/SeoHead";
import { Reveal } from "../components/ui/Reveal";
import { useContent } from "../content/ContentContext";
import {
  blogPostHasTag,
  collectBlogTags,
  formatBlogDate,
  getBlogPostCopy,
  isBlogPostPublic,
  readLikedPostIds,
  slugifyBlogTag,
  sortBlogPostsNewestFirst,
} from "../content/blog";
import { useLocale } from "../i18n/LocaleContext";
import { localizePath } from "../i18n/localeRouting";
import { useLocalizedPath } from "../i18n/useLocalizedPath";
import { absoluteUrl, SITE_NAME } from "../seo/siteConfig";
import { IvySiteFooter, IvySiteHeader } from "../v2/ivy/IvySiteHeader";
import { useNavStageColor } from "../v2/hooks/useNavStageColor";
import "../v2/tokens/tokens.css";
import "../v2/ivy/ivy.css";

/** Match home board (`--v2-board`) so zoom handoff lands on the same tone. */
const JOURNAL_BOARD = "#ffffff";

const POSTIT_ROTATES = ["-rotate-1", "rotate-1", "-rotate-1", "rotate-1"] as const;

export function EntreJornadasPage() {
  const { locale, t } = useLocale();
  const lp = useLocalizedPath();
  const { content, toggleBlogLike, contentError } = useContent();
  const copy = t.blog;
  const [searchParams] = useSearchParams();
  const [likedIds, setLikedIds] = useState(() => readLikedPostIds());
  /** Release nav veil; board stays dotted gray like the home. */
  useNavStageColor(JOURNAL_BOARD);

  const activeTagSlug = slugifyBlogTag(searchParams.get("tag") ?? "");

  const allPosts = useMemo(
    () =>
      sortBlogPostsNewestFirst(
        content.blogPosts.filter((post) => isBlogPostPublic(post)),
      ),
    [content.blogPosts],
  );

  const activeTopic = useMemo(
    () =>
      collectBlogTags(allPosts).find((topic) => topic.slug === activeTagSlug),
    [activeTagSlug, allPosts],
  );

  const posts = useMemo(() => {
    if (!activeTagSlug) return allPosts;
    return allPosts.filter((post) => blogPostHasTag(post, activeTagSlug));
  }, [activeTagSlug, allPosts]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: copy.eyebrow,
    description: copy.seoDescription,
    url: absoluteUrl(localizePath(locale, "/entre-jornadas")),
    inLanguage: locale === "pt" ? "pt-BR" : "en",
    author: {
      "@type": "Person",
      name: SITE_NAME,
      url: absoluteUrl(localizePath(locale, "/")),
    },
    blogPost: posts.map((post) => {
      const postCopy = getBlogPostCopy(post, locale);
      return {
        "@type": "BlogPosting",
        headline: postCopy.title,
        description: postCopy.excerpt,
        datePublished: post.publishedAt ?? post.createdAt,
        url: absoluteUrl(
          localizePath(locale, `/entre-jornadas/${post.slug}`),
        ),
      };
    }),
  };

  return (
    <div className="v2-root journal-page min-h-screen text-neutral-950 v2-board-surface">
      <SeoHead
        title={copy.seoTitle}
        description={copy.seoDescription}
        path="/entre-jornadas"
        type="website"
        locale={locale}
        robots={activeTagSlug ? "noindex, follow" : "index, follow"}
        jsonLd={jsonLd}
      />
      <IvySiteHeader />

      <main style={{ paddingTop: "calc(var(--v2-header-height) + 1.5rem)" }}>
        <section className="section-narrative border-t-0 border-transparent">
          <div className="max-w-7xl mx-auto">
            <Reveal className="flex flex-wrap gap-5 items-end justify-between">
              <div className="max-w-3xl">
                <p className="eyebrow mb-5 text-accent">{copy.eyebrow}</p>
                <h1 className="section-h2">{copy.title}</h1>
                <p className="mt-5 body-md md:text-lg text-neutral-600 max-w-2xl">
                  {copy.subtitle}
                </p>
              </div>
              <p className="eyebrow">
                {String(posts.length).padStart(2, "0")}{" "}
                {locale === "en" ? "articles" : "artigos"}
              </p>
            </Reveal>

            {activeTopic ? (
              <Reveal className="mt-6">
                <p className="text-sm text-neutral-600">
                  {copy.filteringBy}:{" "}
                  <span className="font-semibold text-neutral-950">
                    {activeTopic.label}
                  </span>
                  {" · "}
                  <Link
                    to={lp("/entre-jornadas")}
                    className="font-semibold text-accent hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    {copy.clearFilter}
                  </Link>
                </p>
              </Reveal>
            ) : null}

            {contentError ? (
              <p className="mt-10 body-md" role="alert">
                {locale === "en"
                  ? "The remote article catalog could not be loaded. Showing the local published catalog."
                  : "Não foi possível carregar o catálogo remoto. Exibindo o catálogo publicado local."}
              </p>
            ) : null}

            {allPosts.length === 0 && !contentError ? (
              <p className="mt-10 body-md text-neutral-500">{copy.empty}</p>
            ) : posts.length === 0 ? (
              <p className="mt-10 body-md text-neutral-500">
                {copy.emptyFiltered}
              </p>
            ) : (
              <div className="mt-10 md:mt-12 grid sm:grid-cols-2 gap-5 md:gap-7">
                {posts.map((post, index) => {
                  const postCopy = getBlogPostCopy(post, locale);
                  const rotate = POSTIT_ROTATES[index % POSTIT_ROTATES.length];
                  const dateLabel = formatBlogDate(
                    post.publishedAt || post.createdAt,
                    locale,
                  );
                  const number = String(index + 1).padStart(2, "0");

                  return (
                    <Reveal key={post.id} delay={index * 60} className="h-full">
                      <Link
                        to={lp(`/entre-jornadas/${post.slug}`)}
                        className="group block h-full"
                      >
                        <article
                          className={`journal-postit group-hover:-translate-y-1 ${rotate}`}
                        >
                          <div className="flex flex-wrap gap-3 items-center mb-4">
                            <span className="text-4xl md:text-5xl font-extrabold leading-none text-neutral-200">
                              {number}
                            </span>
                            <span className="post-it post-it-tag post-it-white w-fit rotate-1">
                              {dateLabel || copy.undated}
                            </span>
                          </div>
                          <h2 className="text-xl md:text-2xl font-bold tracking-tight text-neutral-950 text-balance">
                            {postCopy.title}
                          </h2>
                          {postCopy.excerpt ? (
                            <p className="mt-3 text-sm leading-relaxed text-neutral-500 text-pretty line-clamp-3 flex-1">
                              {postCopy.excerpt}
                            </p>
                          ) : (
                            <div className="flex-1" />
                          )}
                          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                            <BlogEngagement
                              views={post.views}
                              likes={post.likes}
                              liked={likedIds.has(post.id)}
                              onToggleLike={() => {
                                const nextLiked = toggleBlogLike(post.id);
                                setLikedIds((current) => {
                                  const next = new Set(current);
                                  if (nextLiked) next.add(post.id);
                                  else next.delete(post.id);
                                  return next;
                                });
                              }}
                              viewsLabel={copy.viewsLabel}
                              likeLabel={copy.likeLabel}
                              likedLabel={copy.likedLabel}
                              compact
                            />
                            <span className="journal-postit__cta w-fit -rotate-1 group-hover:rotate-0 transition-transform">
                              {copy.readMore}
                            </span>
                          </div>
                        </article>
                      </Link>
                    </Reveal>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      <IvySiteFooter />
    </div>
  );
}
