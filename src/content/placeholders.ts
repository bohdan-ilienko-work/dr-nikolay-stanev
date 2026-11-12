import {
  portraitAlt,
  pendingMediaAlt,
  clinicFamilyAlt,
} from "@/messages/media";
import type { Locale } from "./routes";
export type Placeholder = {
  key: string;
  value: string | null;
  requiredForPublic: boolean;
  scope: "site" | "medical" | "media" | "inquiries" | "analytics";
  description: string;
  status?: "missing" | "found-awaiting-rights";
};
export const placeholders: Placeholder[] = [
  ["SITE_DOMAIN", true, "site", "Final HTTPS domain"],
  ["CONTACT_EMAIL", false, "site", "Approved patient email"],
  ["MESSENGER_CONTACTS", false, "site", "Approved messenger channels"],
  [
    "DOCTOR_SOCIAL_URLS",
    false,
    "site",
    "Approved personal professional profiles",
  ],
  [
    "DOCTOR_HOURS_APPROVAL",
    false,
    "site",
    "Owner confirmation of doctor hours",
  ],
  ["POSTAL_CODE", false, "site", "Verified postal code"],
  ["GEO", false, "site", "Verified coordinates"],
  ["PLACE_ID", false, "site", "Verified Google Place ID"],
  ["ENTRANCE_ACCESS", false, "site", "Entrance, floor and access information"],
  ["PARKING", false, "site", "Parking information"],
  [
    "DOCTOR_PORTRAIT",
    true,
    "media",
    "Real portrait found and used locally by explicit user instruction; publication rights remain unconfirmed",
  ],
  [
    "CLINIC_PHOTOS",
    false,
    "media",
    "Official clinic gallery photograph found for explicit local use; publication rights remain unconfirmed",
  ],
  ["WORK_PROCESS_PHOTO", false, "media", "Approved working-process photograph"],
  [
    "MICROSCOPE_PHOTO",
    false,
    "media",
    "Approved photograph of the actual microscope",
  ],
  ["EDUCATION_PHOTOS", false, "media", "Approved training photographs"],
  [
    "CHILD_EVENT_PHOTOS",
    false,
    "media",
    "Approved event photographs with separate child-publication consent",
  ],
  [
    "PHOTO_RIGHTS",
    true,
    "media",
    "Authorship, rights and consent for each published photograph",
  ],
  ["PHD_YEAR", false, "medical", "Year of research doctorate"],
  [
    "SPECIALIST_STATUS",
    false,
    "medical",
    "Formal specialist qualification, if any",
  ],
  ["EQUIPMENT_DETAILS", false, "medical", "Confirmed equipment details"],
  ["NHIF_SCOPE", false, "medical", "Approved NHIF coverage wording"],
  [
    "FIRST_VISIT_REQUIREMENTS",
    false,
    "medical",
    "Organisational and medical preparation requirements",
  ],
  ["APPOINTMENT_DURATION", false, "medical", "Approved appointment duration"],
  ["CHILD_AGE_RANGE", false, "medical", "Confirmed ages accepted"],
  ["CHILD_VISIT_FORMAT", false, "medical", "Confirmed child-visit format"],
  [
    "CHILD_EVENT_DETAILS",
    true,
    "medical",
    "Programme audience, format, date, duration, place, language and parent participation",
  ],
  [
    "COURSE_PROGRAM",
    true,
    "medical",
    "Approved course objectives and programme",
  ],
  ["COURSE_FORMAT", true, "medical", "Approved course format"],
  ["COURSE_DURATION", true, "medical", "Approved course duration"],
  ["COURSE_LANGUAGE", true, "medical", "Approved teaching language"],
  ["COURSE_LOCATION", true, "medical", "Confirmed course venue"],
  ["COURSE_NEXT_DATE", true, "medical", "Confirmed next course date"],
  ["COURSE_PREREQUISITES", true, "medical", "Approved entry requirements"],
  [
    "COURSE_CERTIFICATE_INFO",
    true,
    "medical",
    "Approved certificate information",
  ],
  ["LEGAL_ENTITY", true, "site", "Website operator and data controller"],
  ["LEGAL_ID", true, "site", "Operator registration identifier"],
  ["LEGAL_ADDRESS", true, "site", "Operator legal address"],
  ["PRIVACY_CONTACT", true, "site", "Approved privacy contact"],
  [
    "DATA_RETENTION_POLICY",
    true,
    "inquiries",
    "Approved legal basis, recipients and retention policy",
  ],
  ["INQUIRY_RECIPIENT", true, "inquiries", "Approved delivery recipient"],
  ["PROVIDER_CONFIG", true, "inquiries", "Future provider configuration"],
  ["CONTENT_APPROVAL", true, "site", "Owner approval of all page content"],
  ["TRANSLATION_REVIEW", true, "site", "Human review of all four languages"],
  [
    "CONSENT_LOG_RETENTION_DAYS",
    true,
    "analytics",
    "Approved consent-log retention period",
  ],
  [
    "GOOGLE_PROCESSING_AND_TRANSFER_REVIEW",
    true,
    "analytics",
    "Approved processing and international-transfer review",
  ],
].map(([key, requiredForPublic, scope, description]) => ({
  key: key as string,
  value:
    key === "DOCTOR_PORTRAIT"
      ? "/images/dr-nikolay-stanev-portrait.jpg"
      : key === "CLINIC_PHOTOS"
        ? "/images/dentiko-family-waiting-area.jpg"
        : null,
  status:
    key === "DOCTOR_PORTRAIT" || key === "CLINIC_PHOTOS"
      ? "found-awaiting-rights"
      : "missing",
  requiredForPublic: requiredForPublic as boolean,
  scope: scope as Placeholder["scope"],
  description: description as string,
}));
export type MediaAsset = {
  key: string;
  src: string | null;
  status: "verified-public" | "missing";
  sourceIds: string[];
  sourceUrl: string | null;
  sourcePageUrl: string | null;
  checkedAt: string | null;
  width: number | null;
  height: number | null;
  bytes: number | null;
  author: string | null;
  copyrightNotice: string | null;
  creditSource: string | null;
  usageRights: "pending-confirmation" | null;
  subjectConsent: null;
  localUseAuthorized: boolean;
  localUseAuthorization: string | null;
  approvedForPublic: boolean;
  aspectRatio: string;
  focalPoint: { x: number; y: number };
  alt: Record<Locale, string>;
};
const localAuthorization =
  "The user explicitly requested finding and using a real doctor photograph in the local website preview on 2026-11-12. This is not evidence of permission from the photograph copyright holder.";
export const doctorPortrait: MediaAsset = {
  key: "DOCTOR_PORTRAIT",
  src: "/images/dr-nikolay-stanev-portrait.jpg",
  status: "verified-public",
  sourceIds: ["S03", "P01"],
  sourceUrl:
    "https://mdcprofandreeva.com/wp-content/uploads/2025/04/2025-01-14-%D0%9A%D0%BB%D0%B8%D0%BD%D0%B8%D0%BA%D0%B0-%D0%9F%D1%80%D0%BE%D1%84%D0%B5%D1%81%D0%BE%D1%80-%D0%90%D0%BD%D0%B4%D1%80%D0%B5%D0%B5%D0%B2%D0%B0-83-scaled.jpg",
  sourcePageUrl:
    "https://mdcprofandreeva.com/dentalna-klinika-varna/stanev-bio/",
  checkedAt: "2026-11-12",
  width: 1703,
  height: 2560,
  bytes: 233055,
  author: "Daniela Bogdanova",
  copyrightNotice: "Daniela Bogdanova Photography",
  creditSource:
    "Published WordPress media attachment 793 image_meta.credit and image_meta.copyright; the WordPress account author field is not treated as the photographer.",
  usageRights: "pending-confirmation",
  subjectConsent: null,
  localUseAuthorized: true,
  localUseAuthorization: localAuthorization,
  approvedForPublic: false,
  aspectRatio: "4/5",
  focalPoint: { x: 50, y: 38 },
  alt: portraitAlt,
};
export const doctorSecondaryPortrait: MediaAsset = {
  key: "ABOUT_DOCTOR_PORTRAIT",
  src: "/images/dr-nikolay-stanev-dentiko-portrait.jpg",
  status: "verified-public",
  sourceIds: ["S01", "P02"],
  sourceUrl: "https://dentiko.bg/wp-content/uploads/2023/08/drStanev.jpg",
  sourcePageUrl:
    "https://dentiko.bg/%D0%BB%D0%B5%D0%BA%D0%B0%D1%80%D0%B8%D1%82%D0%B5/",
  checkedAt: "2026-11-12",
  width: 400,
  height: 600,
  bytes: 180601,
  author: null,
  copyrightNotice: null,
  creditSource: null,
  usageRights: "pending-confirmation",
  subjectConsent: null,
  localUseAuthorized: true,
  localUseAuthorization: localAuthorization,
  approvedForPublic: false,
  aspectRatio: "2/3",
  focalPoint: { x: 50, y: 35 },
  alt: portraitAlt,
};
export const clinicFamilyPhoto: MediaAsset = {
  key: "CLINIC_PHOTOS",
  src: "/images/dentiko-family-waiting-area.jpg",
  status: "verified-public",
  sourceIds: ["P03"],
  sourceUrl: "https://dentiko.bg/wp-content/uploads/2023/07/DSC9301.jpg",
  sourcePageUrl:
    "https://dentiko.bg/%D0%B3%D0%B0%D0%BB%D0%B5%D1%80%D0%B8%D1%8F/",
  checkedAt: "2026-11-13",
  width: 2000,
  height: 1335,
  bytes: 165322,
  author: null,
  copyrightNotice: null,
  creditSource:
    "Official Dentiko gallery and WordPress attachment 1116. Caption, photographer credit and copyright metadata are empty; no author is inferred.",
  usageRights: "pending-confirmation",
  subjectConsent: null,
  localUseAuthorized: true,
  localUseAuthorization:
    "The user explicitly requested replacing the home family illustration with a genuine doctor-at-work or clinic photograph in the local preview on 2026-11-13. This does not establish copyright-holder permission for publication.",
  approvedForPublic: false,
  aspectRatio: "8/5",
  focalPoint: { x: 35, y: 55 },
  alt: clinicFamilyAlt,
};
export const mediaManifest: MediaAsset[] = [
  doctorPortrait,
  doctorSecondaryPortrait,
  clinicFamilyPhoto,
  {
    ...doctorPortrait,
    key: "DOCTOR_PORTRAIT_SOURCE_CROP",
    src: "/images/dr-nikolay-stanev-andreeva-portrait.jpg",
    sourceUrl:
      "https://mdcprofandreeva.com/wp-content/uploads/brizy/imgs/2025-01-14-%D0%9A%D0%BB%D0%B8%D0%BD%D0%B8%D0%BA%D0%B0-%D0%9F%D1%80%D0%BE%D1%84%D0%B5%D1%81%D0%BE%D1%80-%D0%90%D0%BD%D0%B4%D1%80%D0%B5%D0%B5%D0%B2%D0%B0-83-scaled-860x1292x0x86x860x940x1743798285.jpg",
    width: 860,
    height: 940,
    bytes: 77767,
    aspectRatio: "43/47",
    focalPoint: { x: 50, y: 40 },
  },
  ...[
    "WORK_PROCESS_PHOTO",
    "MICROSCOPE_PHOTO",
    "EDUCATION_PHOTOS",
    "CHILD_EVENT_PHOTOS",
  ].map((key): MediaAsset => ({
    key,
    src: null,
    status: "missing",
    sourceIds: [],
    sourceUrl: null,
    sourcePageUrl: null,
    checkedAt: null,
    width: null,
    height: null,
    bytes: null,
    author: null,
    copyrightNotice: null,
    creditSource: null,
    usageRights: null,
    subjectConsent: null,
    localUseAuthorized: false,
    localUseAuthorization: null,
    approvedForPublic: false,
    aspectRatio: "3/2",
    focalPoint: { x: 50, y: 50 },
    alt: pendingMediaAlt,
  })),
];
