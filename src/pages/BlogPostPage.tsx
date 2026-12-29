import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { BlogBody } from "../components/blog/BlogBody";
import { BlogEngagement } from "../components/blog/BlogEngagement";
import { SeoHead } from "../components/seo/SeoHead";
import { useContent } from "../content/ContentContext";
import {
  blogTagPath,
  formatBlogDate,
  getBlogPostCopy,
  getRelatedBlogPosts,
  isBlogPostPublic,
  readLikedPostIds,
} from "../content/blog";
import { useLocale } from "../i18n/LocaleContext";
import { localizePath } from "../i18n/localeRouting";
import { useLocalizedPath } from "../i18n/useLocalizedPath";
import { absoluteUrl, SITE_NAME } from "../seo/siteConfig";
import { IvySiteFooter, IvySiteHeader } from "../v2/ivy/IvySiteHeader";
import "../v2/tokens/tokens.css";
import "../v2/ivy/ivy.css";
import "../v2/ivy/internas.css";

export function BlogPostPage() {
  const { slug } = useParams();
  const { locale, t } = useLocale();
  const lp = useLocalizedPath();
  const { content, recordBlogView, toggleBlogLike } = useContent();
  const copy = t.blog;

  const post = content.blogPosts.find(
    (item) => item.slug === slug && isBlogPostPublic(item),
  );

  const [liked, setLiked] = useState(false);

  const related = useMemo(() => {
    if (!post) return [];
    return getRelatedBlogPosts(content.blogPosts, post, 2);
  }, [content.blogPosts, post]);

  useEffect(() => {
    if (!post) return;
    recordBlogView(post.id);
    setLiked(readLikedPostIds().has(post.id));
  }, [post?.id, recordBlogView]);

  if (!post) {
    return <Navigate to={lp("/entre-jornadas")} replace />;
  }

  const postCopy = getBlogPostCopy(post, locale);
  const dateLabel = formatBlogDate(post.publishedAt || post.createdAt, locale);
  const path = `/entre-jornadas/${post.slug}`;
  const localizedPath = localizePath(locale, path);
  const homeUrl = absoluteUrl(localizePath(locale, "/"));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: postCopy.title,
    description: postCopy.excerpt || postCopy.title,
    datePublished: post.publishedAt ?? post.createdAt,
    dateModified: post.updatedAt,
    interactionStatistic: [
      {
        "@type": "InteractionCounter",
        interactionType: "https://schema.org/ReadAction",
        userInteractionCount: post.views,
      },
      {
        "@type": "InteractionCounter",
        interactionType: "https://schema.org/LikeAction",
        userInteractionCount: post.likes,
      },
    ],
    author: {
      "@type": "Person",
      name: SITE_NAME,
      url: homeUrl,
    },
    publisher: {
      "@type": "Person",
      name: SITE_NAME,
      url: homeUrl,
    },
    mainEntityOfPage: absoluteUrl(localizedPath),
    inLanguage: locale === "pt" ? "pt-BR" : "en",
    keywords: post.tags.join(", "),
    image: post.coverImage ? absoluteUrl(post.coverImage) : undefined,
  };

  return (
    <div className="v2-root ivy-site ivy-article journal-page min-h-screen bg-white text-black" id="topo">
      <SeoHead
        title={`${postCopy.title} | ${copy.eyebrow}`}
        description={postCopy.excerpt || postCopy.title}
        path={path}
        image={post.coverImage || undefined}
        type="article"
        locale={locale}
        jsonLd={jsonLd}
      />
      <IvySiteHeader />

      <main>
        <article>
          <header className="section-narrative border-t-0 pb-10 md:pb-12">
            <div className="max-w-3xl">
              <Link to={lp("/entre-jornadas")} className="ivy-article-back">
                {copy.back}
              </Link>
              <p className="eyebrow mt-8 mb-5">{copy.eyebrow}</p>
              <h1 className="section-h2">{postCopy.title}</h1>
              {postCopy.excerpt ? (
                <p className="ivy-article-lead mt-6">{postCopy.excerpt}</p>
              ) : null}
              <div className="ivy-article-meta mt-6">
                {dateLabel ? <span className="ivy-article-date">{dateLabel}</span> : null}
                {post.tags.map((tag) => (
                  <Link key={tag} to={lp(blogTagPath(tag))}>
                    {tag}
                  </Link>
                ))}
              </div>
              <div className="mt-6">
                <BlogEngagement
                  views={post.views}
                  likes={post.likes}
                  liked={liked}
                  onToggleLike={() => setLiked(toggleBlogLike(post.id))}
                  viewsLabel={copy.viewsLabel}
                  likeLabel={copy.likeLabel}
                  likedLabel={copy.likedLabel}
                />
              </div>
            </div>
          </header>

          {post.coverImage ? (
            <div className="max-w-3xl mb-10">
              <img
                src={post.coverImage}
                alt=""
                className="ivy-article-cover w-full h-auto"
                loading="eager"
                decoding="async"
              />
            </div>
          ) : null}

          <div className="section-narrative pt-10 md:pt-14">
            <div className="max-w-3xl">
              <BlogBody body={postCopy.body} />
              <div className="mt-8 pt-8 border-t border-neutral-200">
                <BlogEngagement
                  views={post.views}
                  likes={post.likes}
                  liked={liked}
                  onToggleLike={() => setLiked(toggleBlogLike(post.id))}
                  viewsLabel={copy.viewsLabel}
                  likeLabel={copy.likeLabel}
                  likedLabel={copy.likedLabel}
                />
              </div>
            </div>
          </div>

          {related.length > 0 ? (
            <section className="section-narrative">
              <div className="max-w-7xl mx-auto">
                <p className="eyebrow mb-5">{copy.eyebrow}</p>
                <h2 className="section-h2">{copy.relatedTitle}</h2>
                <div className="mt-10 md:mt-12 grid sm:grid-cols-2 gap-5 md:gap-6">
                  {related.map((item, index) => {
                    const relatedCopy = getBlogPostCopy(item, locale);
                    const relatedDate = formatBlogDate(
                      item.publishedAt || item.createdAt,
                      locale,
                    );

                    return (
                      <Link
                        key={item.id}
                        to={lp(`/entre-jornadas/${item.slug}`)}
                        className="group block h-full"
                      >
                        <article className="journal-postit">
                          <div className="flex flex-wrap gap-3 items-center mb-4">
                            <span className="text-4xl md:text-5xl font-extrabold leading-none">{String(index + 1).padStart(2, "0")}</span>
                            <span className="post-it-tag w-fit">{relatedDate || copy.undated}</span>
                            {item.tags[0] ? (
                              <p>{item.tags.slice(0, 2).join(" · ")}</p>
                            ) : null}
                          </div>
                          <h3 className="font-bold tracking-tight text-balance">{relatedCopy.title}</h3>
                          {relatedCopy.excerpt ? (
                            <p className="mt-3 text-sm leading-relaxed text-pretty line-clamp-3">{relatedCopy.excerpt}</p>
                          ) : null}
                          <div className="flex-1" />
                          <span className="journal-postit__cta mt-5">
                            {copy.readMore}
                          </span>
                        </article>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </section>
          ) : null}
        </article>
      </main>

      <IvySiteFooter />
    </div>
  );
}
