export const sources = [
  {
    id: "S01",
    title: "Dentiko — Doctors",
    url: "https://dentiko.bg/%D0%BB%D0%B5%D0%BA%D0%B0%D1%80%D0%B8%D1%82%D0%B5/",
    checkedAt: "2026-11-12",
    purpose:
      "Doctor name, telephone, education, research, memberships, languages and published hours.",
  },
  {
    id: "S02",
    title: "Dentiko — Contact",
    url: "https://dentiko.bg/%D0%BA%D0%BE%D0%BD%D1%82%D0%B0%D0%BA%D1%82%D0%B8/",
    checkedAt: "2026-11-12",
    purpose: "Clinic address, reception telephone numbers and clinic hours.",
  },
  {
    id: "S03",
    title: "Prof. Andreeva — Dr Stanev biography",
    url: "https://mdcprofandreeva.com/dentalna-klinika-varna/stanev-bio/",
    checkedAt: "2026-11-12",
    purpose:
      "Education, research, continuing education, memberships, languages and NHIF.",
  },
  {
    id: "S04",
    title: "Google Maps — client-provided directions",
    url: "https://maps.app.goo.gl/QBbNXazQP34395p26",
    checkedAt: null,
    purpose:
      "External map link supplied by the client; listing details and coordinates have not been verified.",
  },
  {
    id: "S05",
    title: "Dental Medicine 104, 1/2022, p. 12",
    url: "https://bsadm.org/wp-content/uploads/2025/12/DM_2022_1.pdf",
    checkedAt: "2026-11-12",
    purpose:
      "Research correspondence only; not an approved patient contact channel.",
  },
  {
    id: "S13",
    title: "Apriori Academy — historical masterclass",
    url: "https://apriori-academy.com/masterclass-prof-andreeva-vyzstanovyavane-silno-razrusheni-detski-zybi/",
    checkedAt: "2026-11-12",
    purpose:
      "Historical joint teaching event, Varna, 1 February 2025; not the instrument-removal course.",
  },
  {
    id: "S14",
    title: "National oral-health prevention programme — Varna dentists, 2023",
    url: "https://oralnaprofilaktika.bg/wp-content/uploads/2023/09/Varna_2023.pdf",
    checkedAt: "2026-11-12",
    purpose:
      "Page 2, row 19: Dr. Nikolay Vasilev Stanev and nikolay_stanev@abv.bg, a published clinical contact also matching the research correspondence. This older listing is used only for a user-reviewed local mail draft; current appointment use remains unconfirmed. Its historical clinic address and telephone numbers are not reused.",
  },
  {
    id: "CLIENT",
    title: "Client website specification v1.0 and cookie addendum",
    url: null,
    checkedAt: "2026-11-12",
    purpose:
      "Approved scope, seven service directions, four languages, programme topics and design direction.",
  },
  {
    id: "P01",
    title: "Prof. Andreeva — published Stanev portrait and attachment metadata",
    url: "https://mdcprofandreeva.com/wp-json/wp/v2/media/793",
    checkedAt: "2026-11-12",
    purpose:
      "Exact published full-resolution image source_url, dimensions, file size and photographer credit. The source page labels the portrait in the Stanev biography; no publication licence is inferred.",
  },
  {
    id: "P02",
    title: "Dentiko — labelled Stanev portrait",
    url: "https://dentiko.bg/wp-content/uploads/2023/08/drStanev.jpg",
    checkedAt: "2026-11-12",
    purpose:
      "Source image linked from the Dr. Nikolay Stanev profile. Local preview use explicitly requested by the user; photographer and publication rights unconfirmed.",
  },
  {
    id: "MAP01",
    title: "Dentiko contact page and its linked address map",
    url: "https://dentiko.bg/%D0%BA%D0%BE%D0%BD%D1%82%D0%B0%D0%BA%D1%82%D0%B8/",
    checkedAt: "2026-11-12",
    purpose:
      "The clinic links an address map for Han Kubrat 2. Its embed response identifies address point 43.2202458, 27.8882252 and address Place ID ChIJq9qajoZUpEAR_OcG2zCEaVo. This is the building/address entity, not a verified entrance or a clinic business-listing ID. Exact embed URL is retained in docs/map-implementation.md.",
  },
  {
    id: "MAP02",
    title: "OpenStreetMap neighbourhood data extract",
    url: "https://api.openstreetmap.org/api/0.6/map?bbox=27.882,43.2175,27.891,43.2240",
    checkedAt: "2026-11-12",
    purpose:
      "Actual street and building geometries for the self-hosted SVG map. Data copyright OpenStreetMap contributors, ODbL 1.0; visible attribution retained. No standard OSM raster tiles were downloaded or embedded.",
  },
] as const;
