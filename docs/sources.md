# Evidence register

Checked against the specification and primary webpages on 12 November 2026. Facts have evidence status independently from owner publication approval. All `approvedForPublic` flags remain false; local preview use does not imply owner sign-off. Doctor images were initially excluded. After the user explicitly requested genuine portraits for the local preview, the labelled profile photographs below were downloaded with provenance and outstanding publication rights recorded.

| ID | Primary source | Use and limitations |
| --- | --- | --- |
| S01 | [Dentiko — Doctors](https://dentiko.bg/%D0%BB%D0%B5%D0%BA%D0%B0%D1%80%D0%B8%D1%82%D0%B5/) | Stanev name, direct phone, 2012 graduation, research topic, continuing training, memberships, languages, the Bulgarian National Health Insurance Fund (NHIF) and published hours. Other doctors’ phones and emergency promises must not be attributed to Stanev. |
| S02 | [Dentiko — Contact](https://dentiko.bg/%D0%BA%D0%BE%D0%BD%D1%82%D0%B0%D0%BA%D1%82%D0%B8/) | Troshevo address, two reception landlines and clinic timetable. Clinic hours are distinct from doctor availability. |
| S03 | [Prof. Andreeva — Stanev biography](https://mdcprofandreeva.com/dentalna-klinika-varna/stanev-bio/) | Corroborating education, research, training, memberships, languages and the Bulgarian National Health Insurance Fund (NHIF). Its separate practice location is not substituted for Dentiko. |
| S04 | [Client-provided map](https://maps.app.goo.gl/QBbNXazQP34395p26) | External link supplied in the specification. Listing contents, reviews, coordinates and Place ID are not treated as verified. |
| S05 | [Dental Medicine 104, 1/2022](https://bsadm.org/wp-content/uploads/2025/12/DM_2022_1.pdf) | Correspondence email on page 12: evidence of scientific correspondence only, not current appointment or privacy-contact use. The same value is independently corroborated in clinical source S14. The publication is 2022 despite a 2025 upload path. |
| S14 | [National oral-health prevention programme — Varna dentists, 2023](https://oralnaprofilaktika.bg/wp-content/uploads/2023/09/Varna_2023.pdf) | Page 2, row 19 publishes Dr. Nikolay Vasilev Stanev and nikolay_stanev@abv.bg. This older clinical listing supports only the candidate recipient of a user-reviewed local draft. Current appointment use and public approval remain unconfirmed; historic addresses/phones are not reused. |
| S13 | [Apriori Academy historical masterclass](https://apriori-academy.com/masterclass-prof-andreeva-vyzstanovyavane-silno-razrusheni-detski-zybi/) | Historical participation in Varna on 1 February 2025, in a different teaching event. No programme, dates, prices or organiser contacts reused for the instrument-removal course. |
| CLIENT | Website specification v1.0 and cookie/analytics addendum v1.0 | Seven service directions, four languages, course subject, hygiene programme direction, design, local-only implementation scope and explicit publication gates. |

## Editorial scope

English is the source drafting language for `src/content/pages/en.json`. Bulgarian, Russian and French are translations. General clinical explanations are new editorial drafts with `medicalReviewStatus: pending`; they are not presented as approved quotations or individual medical recommendations. All four language versions and final legal text need human review.

## Relevant policy references

- [Bulgarian Commission for Personal Data Protection](https://cpdp.bg/) — authority for privacy questions and complaints.
- [GDPR official text](https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng) — final operator policy must be checked against actual processing.
- [CookieConsent documentation](https://cookieconsent.orestbida.com/) — implementation library, not a legal approval or server journal.

The policies describe real analytics as inactive. A future Google integration, transfer assessment, durable consent journal and legal approval are separate work.

## Portrait source update — explicit local-preview instruction

| ID | Source | Evidence and limits |
| --- | --- | --- |
| P01 | [Published WordPress attachment 793](https://mdcprofandreeva.com/wp-json/wp/v2/media/793), associated with the [Stanev biography](https://mdcprofandreeva.com/dentalna-klinika-varna/stanev-bio/) | Provides the exact full source URL, 1703×2560 dimensions and published credit/copyright metadata: Daniela Bogdanova / Daniela Bogdanova Photography. It is not evidence of a reuse licence. |
| P02 | [Dentiko labelled doctor portrait](https://dentiko.bg/wp-content/uploads/2023/08/drStanev.jpg), linked from [the doctor profile](https://dentiko.bg/%D0%BB%D0%B5%D0%BA%D0%B0%D1%80%D0%B8%D1%82%D0%B5/) | 400×600 source portrait. Author, usage rights and subject publication consent are not established by the public profile. |

The hero uses a real source photograph in the local preview following the user’s explicit request. The higher-resolution source was found by querying the site’s published WordPress media search for the exact attachment filename shown in the biography HTML. The API returned one matching attachment and its `source_url`; no image URL sequence was guessed. All downloaded variants are tracked in `src/content/placeholders.ts`.

The source context identifies whose profile is illustrated; this does not rely on identifying a person from their face. The profile background is not used to infer current practice location. Credit metadata is preserved, the files are unretouched, and `approvedForPublic: false` remains in place pending rights and consent confirmation. `PHOTO_RIGHTS` is still an unresolved publication gate.

## Theme-memory and terminal-storage clarification

The latest user instruction is System by default and automatic memory after an explicit, informed theme choice. The project keeps preferences separate from analytics; the change simplifies the consent interaction and does not treat localStorage as outside the storage rules.

- [EDPB Guidelines 2/2023, final version 2.0, adopted 7 October 2024](https://www.edpb.europa.eu/system/files/documents/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf): these final guidelines explain the technical scope of Article 5(3), including storing and accessing information. Paragraphs 4 and 40 expressly leave consent-exemption analysis to the individual case, relevant member-state implementation and national authority guidance. They are not a blanket finding that every local preference requires consent, nor an exemption simply because storage is not called a cookie.
- [Bulgarian CPDP — sector-specific guidance](https://cpdp.bg/%D1%81%D0%BF%D0%B5%D1%86%D0%B8%D1%84%D0%B8%D1%87%D0%BD%D0%B8-%D0%BD%D0%B0%D1%81%D0%BE%D0%BA%D0%B8-%D0%B7%D0%B0-%D1%80%D0%B0%D0%B7%D0%BB%D0%B8%D1%87%D0%BD%D0%B8-%D1%81%D0%B5%D0%BA%D1%82%D0%BE%D1%80/): the local reference describes remembered language/settings under functional preferences and the requirement for consent to that category. The project retains category-specific preferences permission rather than silently adopting a general interface exception.
- [CNIL — cookies and trackers](https://cnil.fr/fr/cookies-et-autres-traceurs/que-dit-la-loi): the French authority discusses certain interface customisation as potentially exempt where intrinsic to the requested service. That context does not replace Bulgarian guidance or determine this site's final legal assessment.

The implemented interaction explains before selection that Light, Dark or System will be remembered. Selecting a mode permits only preferences through the CMP, without granting analytics permission; no separate Remember dialog is used. Storage waits for the recorded decision and server acknowledgement. The visible notice, evidence flow and final operator policy still require the documented owner/legal review. This record describes the project decision and sources, not a definitive compliance guarantee.

## Local map evidence update

MAP01/MAP02 in `src/content/sources.ts` and `docs/map-implementation.md` document the new map. The exact Google embed linked from official Dentiko contacts supplies address point 43.2202458, 27.8882252 and address/building Place ID `ChIJq9qajoZUpEAR_OcG2zCEaVo`. This does not verify a separate doctor business listing or entrance. A bounded OpenStreetMap data-API query provided street/building geometry once during preparation; the browser receives local SVG and the ODbL attribution, not remote tiles or a live Google widget. Source and licence files accompany the implementation. The original client map S04 remains a supplied external reference rather than evidence of reviews, business ownership or clinical credentials.
