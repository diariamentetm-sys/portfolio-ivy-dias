import {
  caseStudyConfigs,
  type CaseStudyId,
} from "../../data/casePagesContent";
import type { Locale } from "../../i18n/types";
import { projectVisuals } from "../data/projectVisuals";

export type GalleryProject = {
  slug: string;
  hash: string;
  displayName: string;
  editorialTitle: string;
  description: string;
  path: string;
};

export function galleryProjects(locale: Locale): GalleryProject[] {
  return projectVisuals.map((project) => {
    const caseId = project.slug as CaseStudyId;
    const config = caseStudyConfigs[locale]?.[caseId];
    const editorialTitle = config
      ? `${config.title}${config.titleAccent ?? ""}`.trim()
      : project.heroName ?? project.displayName;
    return {
      slug: project.slug,
      hash: galleryHashForSlug(project.slug),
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
