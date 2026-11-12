import type { Locale } from "@/content/routes";

export const credentialEvidenceLabels = {
  bg: {
    timeline: "Образование и професионално развитие",
    document: "Изследователска работа",
    caption: "Автореферат на дисертация · 2022",
    readPdf: "Прочетете автореферата · PDF",
    sources: "Публикувани източници",
  },
  ru: {
    timeline: "Образование и профессиональное развитие",
    document: "Исследовательская работа",
    caption: "Автореферат диссертации · 2022",
    readPdf: "Читать автореферат · PDF",
    sources: "Опубликованные источники",
  },
  en: {
    timeline: "Education and professional development",
    document: "Research work",
    caption: "Dissertation abstract · 2022",
    readPdf: "Read the dissertation abstract · PDF",
    sources: "Published sources",
  },
  fr: {
    timeline: "Formation et parcours professionnel",
    document: "Travaux de recherche",
    caption: "Résumé de thèse · 2022",
    readPdf: "Lire le résumé de thèse · PDF",
    sources: "Sources publiées",
  },
} satisfies Record<Locale, Record<string, string>>;
