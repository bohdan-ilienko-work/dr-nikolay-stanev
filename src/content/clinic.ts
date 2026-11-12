import type { Fact } from "./types";
import { bulgarianClinicAddress } from "./locales/bg";

export { addresses } from "@/messages/clinic";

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
export const clinic = {
  name: fact("Dentiko", ["S01", "S02"]),
  canonicalUrl: "https://dentiko.bg/",
  address: fact(bulgarianClinicAddress, ["S02"]),
  receptionPhones: fact(["+359 52 70 30 90", "+359 52 50 43 67"], ["S02"]),
  receptionPhoneHrefs: ["tel:+35952703090", "tel:+35952504367"],
  mapsUrl: fact(
    "https://maps.app.goo.gl/QBbNXazQP34395p26",
    ["S04"],
    "client-provided",
  ),
  directionsUrl: fact(
    "https://www.google.com/maps/dir/?api=1&destination=43.2202458%2C27.8882252&destination_place_id=ChIJq9qajoZUpEAR_OcG2zCEaVo",
    ["S02", "MAP01"],
  ),
  clinicHours: fact(
    {
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "08:00",
      closes: "20:00",
    },
    ["S02"],
  ),
  timezone: "Europe/Sofia",
  postalCode: missing<string>(),
  // Address point verified from the map embedded on the clinic contact page.
  // It does not establish the entrance or a separate doctor/business listing.
  geo: fact({ latitude: 43.2202458, longitude: 27.8882252 }, ["S02", "MAP01"]),
  placeId: fact("ChIJq9qajoZUpEAR_OcG2zCEaVo", ["S02", "MAP01"]),
  entranceAccess: missing<string>(),
  parking: missing<string>(),
  floor: missing<string>(),
};
