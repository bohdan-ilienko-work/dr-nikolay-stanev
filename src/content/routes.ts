export const locales = ["bg", "ru", "en", "fr"] as const;
export type Locale = (typeof locales)[number];
export type RouteKind =
  | "home"
  | "about"
  | "credentials"
  | "catalog"
  | "service"
  | "children"
  | "event"
  | "visit"
  | "education"
  | "course"
  | "faq"
  | "contact"
  | "appointment"
  | "policy";
export const routes = [
  {
    id: "home",
    path: "",
    kind: "home",
    titleKey: "home",
    indexable: true,
    medical: false,
  },
  {
    id: "about",
    path: "/about",
    kind: "about",
    titleKey: "about",
    indexable: true,
    medical: false,
  },
  {
    id: "qualifications",
    path: "/about/qualifications",
    kind: "credentials",
    titleKey: "qualifications",
    indexable: true,
    medical: false,
  },
  {
    id: "services",
    path: "/services",
    kind: "catalog",
    titleKey: "services",
    indexable: true,
    medical: false,
  },
  {
    id: "consultation",
    path: "/services/consultation",
    kind: "service",
    titleKey: "consultation",
    indexable: true,
    medical: true,
  },
  {
    id: "caries-treatment",
    path: "/services/caries-treatment",
    kind: "service",
    titleKey: "cariesTreatment",
    indexable: true,
    medical: true,
  },
  {
    id: "microscope-dentistry",
    path: "/services/microscope-dentistry",
    kind: "service",
    titleKey: "microscopeDentistry",
    indexable: true,
    medical: true,
  },
  {
    id: "endodontics",
    path: "/services/endodontics",
    kind: "service",
    titleKey: "endodontics",
    indexable: true,
    medical: true,
  },
  {
    id: "computer-controlled-anesthesia",
    path: "/services/computer-controlled-anesthesia",
    kind: "service",
    titleKey: "computerAnesthesia",
    indexable: true,
    medical: true,
  },
  {
    id: "prosthodontics",
    path: "/services/prosthodontics",
    kind: "service",
    titleKey: "prosthodontics",
    indexable: true,
    medical: true,
  },
  {
    id: "children",
    path: "/children",
    kind: "children",
    titleKey: "children",
    indexable: true,
    medical: true,
  },
  {
    id: "oral-hygiene",
    path: "/children/oral-hygiene",
    kind: "event",
    titleKey: "oralHygiene",
    indexable: true,
    medical: true,
  },
  {
    id: "first-visit",
    path: "/first-visit",
    kind: "visit",
    titleKey: "firstVisit",
    indexable: true,
    medical: false,
  },
  {
    id: "education",
    path: "/education",
    kind: "education",
    titleKey: "education",
    indexable: true,
    medical: false,
  },
  {
    id: "broken-instrument-removal",
    path: "/education/broken-instrument-removal",
    kind: "course",
    titleKey: "brokenInstrumentRemoval",
    indexable: true,
    medical: true,
  },
  {
    id: "faq",
    path: "/faq",
    kind: "faq",
    titleKey: "faq",
    indexable: true,
    medical: false,
  },
  {
    id: "contact",
    path: "/contact",
    kind: "contact",
    titleKey: "contact",
    indexable: true,
    medical: false,
  },
  {
    id: "appointment",
    path: "/appointment",
    kind: "appointment",
    titleKey: "appointment",
    indexable: false,
    medical: false,
  },
  {
    id: "privacy",
    path: "/privacy",
    kind: "policy",
    titleKey: "privacy",
    indexable: false,
    medical: false,
  },
  {
    id: "cookies",
    path: "/cookies",
    kind: "policy",
    titleKey: "cookies",
    indexable: false,
    medical: false,
  },
  {
    id: "legal",
    path: "/legal",
    kind: "policy",
    titleKey: "legal",
    indexable: false,
    medical: false,
  },
] as const;
export type RouteId = (typeof routes)[number]["id"];
export type SiteRoute = (typeof routes)[number];
export function getRoute(path: string): SiteRoute | undefined {
  return routes.find((route) => route.path === path.replace(/\/$/, ""));
}
export function routeById(id: string): SiteRoute | undefined {
  return routes.find((route) => route.id === id);
}
export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
