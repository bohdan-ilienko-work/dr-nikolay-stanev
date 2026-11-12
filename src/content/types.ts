import type { Locale, RouteId } from "./routes";
export type EvidenceStatus =
  "verified-public" | "client-provided" | "needs-confirmation" | "missing";
export type Fact<T> = {
  value: T | null;
  status: EvidenceStatus;
  sourceIds: string[];
  checkedAt: string | null;
  approvedForPublic: boolean;
};
export type ContentSection = {
  title: string;
  body: string[];
  items?: string[];
  placeholderKeys?: string[];
};
export type FaqItem = { question: string; answer: string; linkId?: RouteId };
export type PageContent = {
  id: RouteId;
  locale: Locale;
  path: string;
  status: "draft" | "review" | "published";
  title: string;
  description: string;
  h1: string;
  eyebrow: string;
  intro: string;
  updatedAt: string | null;
  medicalReviewStatus: "not-required" | "pending" | "approved";
  reviewedBy: string | null;
  reviewedAt: string | null;
  sections: ContentSection[];
  faq: FaqItem[];
  relatedIds: RouteId[];
};
