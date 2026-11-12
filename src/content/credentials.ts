import { credentialLabels } from "@/messages/credentials";
import type { Locale } from "./routes";

type LocalizedText = Record<Locale, string>;
export type CredentialKind =
  | "education"
  | "degree"
  | "research"
  | "training"
  | "membership"
  | "teaching"
  | "publication";
export type Credential = {
  id: string;
  kind: CredentialKind;
  year: number | null;
  status: "verified-public";
  evidence:
    | "university-record"
    | "published-profile"
    | "organiser-programme"
    | "journal";
  checkedAt: string;
  approvedForPublic: false;
  sourceIds: string[];
  title: LocalizedText;
  summary: LocalizedText;
  links: { label: LocalizedText; url: string; type: "web" | "pdf" }[];
};
const checkedAt = "2026-11-13";
const UNIVERSITY = "https://www.mu-varna.bg/BG/Research/stanev";
const ABSTRACT =
  "https://www.mu-varna.bg/BG/Research/Documents/2022%20-%20proceduri/doktor/n%20stanev/AVTOREFERAT_D-r_STANEV_2022.pdf";
const REVIEW =
  "https://www.mu-varna.bg/BG/Research/Documents/2022%20-%20proceduri/doktor/n%20stanev/2_%D0%BF%D1%80%D0%BE%D1%84.%D0%91%D0%B5%D0%BB%D1%87%D0%B5%D0%B2%D0%B0_%D0%91%D0%93.pdf";
const DENTIKO =
  "https://dentiko.bg/%D0%BB%D0%B5%D0%BA%D0%B0%D1%80%D0%B8%D1%82%D0%B5/";
const BIO = "https://mdcprofandreeva.com/dentalna-klinika-varna/stanev-bio/";
const TEACHING =
  "https://apriori-academy.com/masterclass-prof-andreeva-vyzstanovyavane-silno-razrusheni-detski-zybi/";
const JOURNAL = "https://bsadm.org/wp-content/uploads/2025/12/DM_2022_1.pdf";
const profileLink = {
  label: credentialLabels.profileLink,
  url: DENTIKO,
  type: "web" as const,
};
const universityLink = {
  label: credentialLabels.universityLink,
  url: UNIVERSITY,
  type: "web" as const,
};
const abstractLink = {
  label: credentialLabels.abstractLink,
  url: ABSTRACT,
  type: "pdf" as const,
};
const entry = (
  value: Omit<Credential, "status" | "checkedAt" | "approvedForPublic">,
): Credential => ({
  ...value,
  status: "verified-public",
  checkedAt,
  approvedForPublic: false,
});

/** Publicly evidenced facts, not certificate verification or owner publication approval. */
export const credentials: Credential[] = [
  entry({
    id: "dental-medicine-2012",
    kind: "education",
    year: 2012,
    evidence: "university-record",
    sourceIds: ["C03", "S01", "S13"],
    title: credentialLabels.dentalMedicineTitle,
    summary: credentialLabels.dentalMedicineSummary,
    links: [
      profileLink,
      {
        label: credentialLabels.universityReviewLink,
        url: REVIEW,
        type: "pdf",
      },
    ],
  }),
  entry({
    id: "research-doctorate",
    kind: "degree",
    year: null,
    evidence: "published-profile",
    sourceIds: ["S01", "S03", "C01", "C02"],
    title: credentialLabels.doctorateTitle,
    summary: credentialLabels.doctorateSummary,
    links: [profileLink, universityLink],
  }),
  entry({
    id: "dissertation-2022",
    kind: "research",
    year: 2022,
    evidence: "university-record",
    sourceIds: ["C01", "C02"],
    title: credentialLabels.dissertationTitle,
    summary: credentialLabels.dissertationSummary,
    links: [abstractLink, universityLink],
  }),
  entry({
    id: "endodontic-training",
    kind: "training",
    year: null,
    evidence: "published-profile",
    sourceIds: ["S01", "S03"],
    title: credentialLabels.endodonticsTitle,
    summary: credentialLabels.endodonticsSummary,
    links: [profileLink],
  }),
  entry({
    id: "gnathology-training",
    kind: "training",
    year: null,
    evidence: "published-profile",
    sourceIds: ["S01", "S03"],
    title: credentialLabels.gnathologyTitle,
    summary: credentialLabels.gnathologySummary,
    links: [
      {
        label: credentialLabels.biographyLink,
        url: BIO,
        type: "web",
      },
    ],
  }),
  entry({
    id: "paediatric-training",
    kind: "training",
    year: null,
    evidence: "published-profile",
    sourceIds: ["S01", "S03"],
    title: credentialLabels.paediatricTrainingTitle,
    summary: credentialLabels.paediatricTrainingSummary,
    links: [profileLink],
  }),
  entry({
    id: "pain-and-communication-training",
    kind: "training",
    year: null,
    evidence: "published-profile",
    sourceIds: ["S01", "S03"],
    title: credentialLabels.painTrainingTitle,
    summary: credentialLabels.painTrainingSummary,
    links: [profileLink],
  }),
  entry({
    id: "professional-memberships",
    kind: "membership",
    year: null,
    evidence: "published-profile",
    sourceIds: ["S01", "S03"],
    title: credentialLabels.membershipsTitle,
    summary: credentialLabels.membershipsSummary,
    links: [profileLink],
  }),
  entry({
    id: "teaching-programme-2025",
    kind: "teaching",
    year: 2025,
    evidence: "organiser-programme",
    sourceIds: ["S13"],
    title: credentialLabels.teachingTitle,
    summary: credentialLabels.teachingSummary,
    links: [
      {
        label: credentialLabels.teachingProgrammeLink,
        url: TEACHING,
        type: "web",
      },
    ],
  }),
  entry({
    id: "publications-2022",
    kind: "publication",
    year: 2022,
    evidence: "journal",
    sourceIds: ["S05"],
    title: credentialLabels.publicationsTitle,
    summary: credentialLabels.publicationsSummary,
    links: [
      {
        label: credentialLabels.journalLink,
        url: JOURNAL,
        type: "pdf",
      },
    ],
  }),
];

export function getCredentials(locale: Locale) {
  return credentials.map((credential) => ({
    ...credential,
    title: credential.title[locale],
    summary: credential.summary[locale],
    links: credential.links.map((link) => ({
      ...link,
      label: link.label[locale],
    })),
  }));
}

export const credentialDocument = {
  kind: "dissertation-abstract" as const,
  year: 2022,
  previewSrc: "/images/stanev-research-abstract-2022.webp",
  width: 1128,
  height: 1600,
  bytes: 97880,
  originalUrl: ABSTRACT,
  sourceIds: ["C01", "C02"],
  checkedAt,
  approvedForPublic: false,
  usageRights: "pending-confirmation" as const,
  title: credentialLabels.documentTitle,
  alt: credentialLabels.documentAlt,
  description: credentialLabels.documentDescription,
};

export const credentialSources = [
  {
    id: "C01",
    title: "MU Varna — Dr Nikolay Vasilev Stanev, doctoral procedure",
    url: UNIVERSITY,
    checkedAt,
  },
  {
    id: "C02",
    title: "MU Varna — 2022 dissertation abstract",
    url: ABSTRACT,
    checkedAt,
  },
  {
    id: "C03",
    title: "MU Varna — Prof Belcheva’s doctoral review",
    url: REVIEW,
    checkedAt,
  },
  { id: "S01", title: "Dentiko — doctor profile", url: DENTIKO, checkedAt },
  { id: "S03", title: "Prof Andreeva — Stanev biography", url: BIO, checkedAt },
  {
    id: "S13",
    title: "Apriori Academy — historical 2025 masterclass",
    url: TEACHING,
    checkedAt,
  },
  {
    id: "S05",
    title: "Dental Medicine, volume 104, issue 1/2022",
    url: JOURNAL,
    checkedAt,
  },
] as const;

/** Internal evidence limits; do not create empty certificate tiles from these. */
export const credentialEvidenceGaps = {
  diplomaScan:
    "No identity-confirmed diploma scan found in the checked primary sources.",
  trainingCertificates:
    "Profile-listed training is not a published certificate scan or verified completion date.",
  doctorateAwardDate:
    "The 2022 abstract and scheduled defence do not establish the final diploma or award date. Degree possession is stated separately by S01/S03; year remains null.",
  specialistQualification:
    "A research doctorate and short-course training do not establish a formally awarded clinical specialty. No specialist title is inferred.",
  academicEmployment:
    "Historical assistant references in the 2022 abstract and 2025 programme are not evidence of current university employment.",
};
