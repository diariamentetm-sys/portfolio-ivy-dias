import {
  caseStudyConfigs,
  type CaseStudyId,
} from "../../data/casePagesContent";
import type { Locale } from "../../i18n/types";
import { projectVisuals, type ProjectVisual } from "../data/projectVisuals";

/** Package order: Claro, then Petrobras/RiskAI, then the remaining live catalog. */
const GALLERY_ORDER = [
  "claro",
  "gerenciador-de-riscos-com-ai",
  "cashlog",
  "eskgo",
  "unilever",
  "etitulo",
  "bbnk",
  "gopan",
  "trusthub",
  "policia-federal",
] as const;

export type GalleryProject = {
  slug: string;
  hash: string;
  displayName: string;
  editorialTitle: string;
  description: string;
  path: string;
};

function visualFor(slug: string): ProjectVisual | undefined {
  return projectVisuals.find((item) => item.slug === slug);
}

function hashFor(project: ProjectVisual): string {
  if (project.slug === "gerenciador-de-riscos-com-ai") return "petrobras";
  return project.slug;
}

export function galleryProjects(locale: Locale): GalleryProject[] {
  const ordered = [
    ...GALLERY_ORDER.map((slug) => visualFor(slug)).filter(
      (item): item is ProjectVisual => Boolean(item),
    ),
    ...projectVisuals
      .filter((item) => !GALLERY_ORDER.includes(item.slug as (typeof GALLERY_ORDER)[number]))
      .sort((a, b) => a.order - b.order),
  ];

  return ordered.map((project) => {
    const caseId = project.slug as CaseStudyId;
    const config = caseStudyConfigs[locale]?.[caseId];
    const editorialTitle = config
      ? `${config.title}${config.titleAccent ?? ""}`.trim()
      : project.heroName ?? project.displayName;
    return {
      slug: project.slug,
      hash: hashFor(project),
      displayName: project.displayName,
      editorialTitle,
      description: config?.subtitle ?? project.summary,
      path: `/cases/${project.slug}`,
    };
  });
}

export function galleryIndexForSlug(slug: string, locale: Locale = "pt"): number {
  const projects = galleryProjects(locale);
  const bySlug = projects.findIndex((item) => item.slug === slug);
  if (bySlug >= 0) return bySlug;
  return projects.findIndex((item) => item.hash === slug);
}

export function galleryHashForSlug(slug: string): string {
  if (slug === "gerenciador-de-riscos-com-ai") return "petrobras";
  return slug;
}
