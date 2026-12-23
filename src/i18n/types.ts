export type Locale = "en" | "pt";

/** Default / x-default locale for SEO and first visit without preference. */
export const DEFAULT_LOCALE: Locale = "pt";
export const LOCALE_STORAGE_KEY = "ivy-portfolio-locale";

export type NavKey =
  | "about"
  | "specialties"
  | "work"
  | "blog"
  | "testimonials"
  | "timeline"
  | "contact";

export type Dictionary = {
  nav: Record<NavKey, string>;
  hero: {
    tags: string[];
    titleBefore: string;
    titleAccent: string;
    subtitle: string;
    ctaWork: string;
    ctaContact: string;
    role: string;
    roleTags: string[];
    location: string;
    locationTags: string[];
    stats: { value: string; label: string }[];
    imageAlt: string;
    /** Handwritten workshop notes that appear over the hero title on hover. */
    titleNotes: string[];
  };
  about: {
    eyebrow: string;
    title: string;
    /** Editorial intro — text before the inline sticker. */
    introBefore: string;
    /** Editorial intro — text right after the sticker. */
    introAfter: string;
    /** Editorial intro — lower-contrast supporting line. */
    introMuted: string;
    /** Editorial intro — closing punch in full contrast. */
    introClose: string;
    p1: string;
    p2: string;
    brandsLabel: string;
    brands: string;
    educationLabel: string;
    education: {
      school: string;
      degree: string;
      period: string;
    }[];
    languagesLabel: string;
    languages: {
      id: "pt" | "en" | "it";
      name: string;
      level: string;
      body: string;
    }[];
    /** V2 About — specialties grid headline. */
    frontsTitle: string;
  };
  specialties: {
    eyebrow: string;
    title: string;
    intro: string;
    items: { num: string; title: string; desc: string }[];
  };
  work: {
    eyebrow: string;
    title: string;
    intro: string;
    countLabel: string;
    cta: string;
    filterAll: string;
    categories: {
      "service-design": string;
      "continuous-improvement": string;
      "ux-ui": string;
    };
    industryEyebrow: string;
    industryTitle: string;
    industries: { label: string; brands: string }[];
    cases: {
      id: string;
      n: string;
      kicker: string;
      subtitle: string;
      title: string;
      description: string;
      path: string;
    }[];
  };
  testimonials: {
    eyebrow: string;
    title: string;
    intro: string;
    carouselLabel: string;
    prevLabel: string;
    nextLabel: string;
    linkedinCta: string;
    items: {
      name: string;
      role: string;
      quote: string;
      featured?: boolean;
    }[];
    /** Visitor sticky → email approval flow on the hero board. */
    noteSubmit: {
      title: string;
      readTitle: string;
      close: string;
      hint: string;
      formName: string;
      formEmail: string;
      formRole: string;
      formMessage: string;
      namePlaceholder: string;
      emailPlaceholder: string;
      rolePlaceholder: string;
      messagePlaceholder: string;
      send: string;
      sending: string;
      successTitle: string;
      successBody: string;
      error: string;
      pending: string;
    };
  };
  timeline: {
    eyebrow: string;
    title: string;
    items: { period: string; company: string; role: string; scope: string }[];
  };
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    tags: string[];
    photoAlt: string;
    formName: string;
    formEmail: string;
    formMessage: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    messagePlaceholder: string;
    submit: string;
    submitting: string;
    formHint: string;
    formError: string;
    successTitle: string;
    successBody: string;
  };
  footer: {
    role: string;
  };
  caseChrome: {
    back: string;
    allWork: string;
    aboutProject: string;
    alsoSee: string;
    context: string;
    endStudy: string;
    backTop: string;
  };
  blog: {
    eyebrow: string;
    title: string;
    subtitle: string;
    empty: string;
    emptyFiltered: string;
    readMore: string;
    back: string;
    undated: string;
    viewsLabel: string;
    likeLabel: string;
    likedLabel: string;
    relatedTitle: string;
    topicsLabel: string;
    filteringBy: string;
    clearFilter: string;
    seoTitle: string;
    seoDescription: string;
  };
  admin: {
    title: string;
    loginTitle: string;
    password: string;
    login: string;
    logout: string;
    heroTab: string;
    projectsTab: string;
    blogTab: string;
    contactTab: string;
    save: string;
    saving: string;
    saved: string;
    saveError: string;
    uploadImage: string;
    uploading: string;
    imageUrl: string;
    heroImage: string;
    contactImage: string;
    addProject: string;
    addPost: string;
    deleteProject: string;
    deletePost: string;
    publish: string;
    unpublish: string;
    editEn: string;
    editPt: string;
  };
  /** Local board pet notes (Bibi / Belinha) — not workshop testimonials. */
  matilha: {
    notesBibi: [string, string, string];
    notesBelinha: [string, string, string];
    cuddle: string;
    play: string;
    resize: string;
    close: string;
    drag: string;
    speech: Record<string, string>;
  };
  /** Hero freehand recognizer: heart, guitar, hay, and the # match. */
  traco: {
    youStart: string;
    botPlaying: string;
    yourTurn: string;
    inking: string;
    youWin: string;
    ivyWin: string;
    draw: string;
    copyWin: string;
    copyLose: string;
    copyDraw: string;
    rematch: string;
    backToBoard: string;
    leave: string;
    cursor: string;
    canvas: string;
    scoreYou: string;
    cell: string;
    empty: string;
    soundHint: string;
    clear: string;
  };
};
