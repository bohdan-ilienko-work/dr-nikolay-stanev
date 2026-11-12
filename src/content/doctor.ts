import { bulgarianDoctorDetails } from "./locales/bg";
import type { Fact } from "./types";
const fact = <T>(
  value: T,
  sourceIds: string[],
  status: Fact<T>["status"] = "verified-public",
): Fact<T> => ({
  value,
  status,
  sourceIds,
  checkedAt: "2026-11-12",
  approvedForPublic: false,
});
const missing = <T>(): Fact<T> => ({
  value: null,
  status: "missing",
  sourceIds: [],
  checkedAt: null,
  approvedForPublic: false,
});
export const doctor = {
  name: fact(bulgarianDoctorDetails.name, ["S01", "S03"]),
  latinName: fact("Dr. Nikolay Stanev", ["S01", "S03"]),
  phone: fact("+359 898 580 098", ["S01"]),
  phoneHref: "tel:+359898580098",
  clinic: fact("Dentiko", ["S01", "S02"]),
  education: fact(
    {
      institution: bulgarianDoctorDetails.educationInstitution,
      year: 2012,
      field: bulgarianDoctorDetails.educationField,
    },
    ["S01", "S03"],
  ),
  doctorate: fact(
    {
      degree: bulgarianDoctorDetails.degree,
      researchTopic: bulgarianDoctorDetails.researchTopic,
      year: null,
    },
    ["S01", "S03"],
  ),
  memberships: fact(bulgarianDoctorDetails.memberships, ["S01", "S03"]),
  languages: fact(
    ["bg", "ru", "en", "fr"],
    ["S01", "S03", "CLIENT"],
    "client-provided",
  ),
  worksWithNhif: fact(true, ["S01", "S03"]),
  publishedDoctorHours: fact(
    [
      {
        days: ["Monday", "Thursday", "Friday"],
        opens: "09:00",
        closes: "18:00",
      },
      { days: ["Tuesday", "Wednesday"], opens: "09:00", closes: "14:00" },
    ],
    ["S01"],
  ),
  // Published clinical contact in the 2023 prevention programme. Current use
  // still needs owner confirmation; local mail drafts disclose that status.
  email: fact("nikolay_stanev@abv.bg", ["S14", "S05"], "needs-confirmation"),
  messengers: missing<Record<string, string>>(),
  socialUrls: missing<string[]>(),
  specialistStatus: missing<string>(),
  registrationNumber: missing<string>(),
  academicPosition: missing<string>(),
};
export const researchOnly = {
  correspondenceEmail: fact(
    "nikolay_stanev@abv.bg",
    ["S05"],
    "needs-confirmation",
  ),
};
