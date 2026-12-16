import { v2Theme } from "../../tokens/theme";
import type { HeroSticky } from "./types";

export const WORKSHOP_STICKY_PREFIX = "workshop-sticky";
export type PendingTestimonial = {
  id: string;
  name: string;
  message: string;
  color: string;
};

export function isWorkshopSticky(id: string) {
  return id.startsWith(WORKSHOP_STICKY_PREFIX);
}

/** @deprecated — workshop no longer uses namePixel glyphs. */
export function isWorkshopPixel(id: string) {
  return id.startsWith("workshop-pixel");
}

export type WorkshopNote = {
  peer: string;
  role: string;
  preview: string;
  quote: string;
  color: string;
  x: number;
  y: number;
  rotate: number;
  /** Presence orbit key paired to this note. */
  orbit: "a" | "b" | "c" | "d";
};

export function workshopNotes(locale: "pt" | "en"): WorkshopNote[] {
  if (locale === "en") {
    return [
      {
        peer: "Vinicius",
        role: "Head of Product, Payments | Fintech & Payment Infrastructure",
        preview: "my reference in product design",
        quote:
          "Ivy is my reference in product design. Dedicated, restless and fully focused on user empathy. Beyond teaching me a lot about design and product, she taught me to be a better person. Anyone who gets the chance to work with a professional like Ivy Dias can consider themselves privileged.",
        color: v2Theme.colors.lime,
        x: 12,
        y: 66,
        rotate: -4,
        orbit: "a",
      },
      {
        peer: "Julliane",
        role: "Marketing Coordinator",
        preview: "creative, fast, committed",
        quote:
          "An excellent art director — creative, fast and committed to quality. She thinks about usability, gives great briefs to developers and contributes ideas that elevate planning and delivery for major clients.",
        color: v2Theme.colors.pink,
        x: 18,
        y: 65,
        rotate: 3,
        orbit: "b",
      },
      {
        peer: "Thiago",
        role: "Full-Stack Architect · AI-driven Builder",
        preview: "I highly recommend",
        quote:
          "I worked with Ivy at Inter.net and Vorttex on several client projects. Insightful professional, highly competent art director — her work exceeds expectations. I highly recommend.",
        color: "#C5B4E3",
        x: 12.5,
        y: 74,
        rotate: 2.5,
        orbit: "c",
      },
      {
        peer: "João",
        role: "IT Commercial Director",
        preview: "sensational creative line",
        quote:
          "A sensational creative line: she understands client needs and turns them into art. From simple ideas she innovates and delivers high-level work, always on time. I highly recommend!",
        color: v2Theme.colors.orange,
        x: 18.5,
        y: 75,
        rotate: -2,
        orbit: "d",
      },
    ];
  }

  return [
    {
      peer: "Vinicius",
      role: "Head of Product, Payments | Fintech & Payment Infrastructure",
      preview: "referência em design de produto",
      quote:
        "A Ivy é a minha referência em design de produto. Dedicada, inconformada e com total foco e empatia no usuário. Além de ter me ensinado muito sobre design e produto, me ensinou a ser uma pessoa melhor. Qualquer pessoa que tiver a oportunidade de trabalhar com um profissional igual a Ivy Dias, pode se considerar uma pessoa privilegiada.",
      color: v2Theme.colors.lime,
      x: 12,
      y: 66,
      rotate: -4,
      orbit: "a",
    },
    {
      peer: "Julliane",
      role: "Marketing Coordinator",
      preview: "criativa, rápida, qualidade",
      quote:
        "Excelente diretora de arte — criativa, rápida e comprometida com a qualidade. Pensa na usabilidade, passa ótimos briefings aos desenvolvedores e contribui com ideias que elevam planejamentos e entregas para grandes clientes.",
      color: v2Theme.colors.pink,
      x: 18,
      y: 65,
      rotate: 3,
      orbit: "b",
    },
    {
      peer: "Thiago",
      role: "Full-Stack Architect · AI-driven Builder",
      preview: "I highly recommend",
      quote:
        "I worked with Ivy at Inter.net and Vorttex on several client projects. Insightful professional, highly competent art director — her work exceeds expectations. I highly recommend.",
      color: "#C5B4E3",
      x: 12.5,
      y: 74,
      rotate: 2.5,
      orbit: "c",
    },
    {
      peer: "João",
      role: "Diretor Comercial de TI",
      preview: "linha criativa sensacional",
      quote:
        "Linha criativa sensacional: entende as necessidades do cliente e transforma em arte. A partir de ideias simples, inova e entrega trabalho de alto nível, sempre no prazo. Recomendo com certeza!",
      color: v2Theme.colors.orange,
      x: 18.5,
      y: 75,
      rotate: -2,
      orbit: "d",
    },
  ];
}

export type WorkshopSticky = HeroSticky & {
  peer: string;
  role: string;
  quote: string;
  sizePct: number;
};
