# Content gaps and publication gates

Editorial source created: 2026-11-12. English is the original drafting language. Bulgarian, Russian and French are full translations; translation and clinical review remain separate approvals. No medical content has been signed off by Dr. Stanev: `reviewedBy` and `reviewedAt` are null, with `medicalReviewStatus: pending` on clinical pages. `updatedAt` records actual creation of this editorial version, not a medical review.

The local implementation is intended to be complete while these honest gaps remain. Completion of the development task does not mean publication approval. All source facts retain `approvedForPublic: false` until the owner approves them. Publicly verified facts can be shown in the preview, but their public release requires approval. Do not replace null data with plausible values.

## Confirmed reference facts

The specification and primary sources agree on the doctor's name; Dentiko, Varna; the doctor telephone `+359 898 580 098`; the clinic address at 2 Han Kubrat Street, Troshevo; and reception numbers `+359 52 70 30 90` and `+359 52 50 43 67`. Education in Dental Medicine at Medical University — Sofia in 2012, the research doctorate subject, listed memberships, languages and work with the Bulgarian National Health Insurance Fund (NHIF) are supported by published biographies. The clinic and the person remain separate entities.

The doctor's published timetable is held in `publishedDoctorHours`, and the clinic timetable in `clinicHours`. Neither is displayed as confirmed availability. Public wording remains “By appointment. Please confirm the time by telephone.” A timetable is not an inventory of free slots. Weekend availability and emergency coverage are not assumed.

## Owner decisions and missing materials

| Keys | Required input | Current behaviour |
| --- | --- | --- |
| `SITE_DOMAIN` | Final approved HTTPS origin | Local preview; indexing stays disabled. |
| `CONTENT_APPROVAL`, `TRANSLATION_REVIEW` | Owner approval, doctor clinical review and human review of all four languages | Content stays review/draft and is not indexable. |
| `DOCTOR_PORTRAIT`, `PHOTO_RIGHTS` | Real source portrait found; confirm publication rights and any required subject consent | A genuine doctor portrait is used in the local preview at the user’s explicit request. `DOCTOR_PORTRAIT` now has a candidate asset; `PHOTO_RIGHTS` remains a blocking null. |
| `CLINIC_PHOTOS`, `WORK_PROCESS_PHOTO`, `MICROSCOPE_PHOTO`, `EDUCATION_PHOTOS`, `CHILD_EVENT_PHOTOS` | Genuine approved materials | A verified photograph of Dentiko’s waiting area now replaces the home illustration and accompanies the children’s page. Source P03 is recorded; reuse rights remain unconfirmed. Work-process, microscope, training and child-event images are still missing; none are invented. |
| `CONTACT_EMAIL` | Confirm current appointment use and approve publication of the email candidate | S14 independently publishes the address in a 2023 clinical list. Local drafts show the candidate with a current-use caution; status needs-confirmation and public approval false. It is not a privacy contact. |
| `MESSENGER_CONTACTS`, `DOCTOR_SOCIAL_URLS` | Approved channels belonging to the doctor | Hidden; no invented links or clinic social profiles substituted. |
| `DOCTOR_HOURS_APPROVAL` | Approval of the found timetable | By-appointment wording; no structured opening hours. |
| `GEO`, `PLACE_ID` | Owner approval and precise address/business distinction | Official Dentiko embed supplies address point 43.2202458, 27.8882252 and address/building identifier. These are not a confirmed business listing or entrance. Local SVG map/provenance documented separately; public approval remains false. |
| `POSTAL_CODE`, `ENTRANCE_ACCESS`, `PARKING` | Verified practical details | Not inferred; ask before travelling. No accessibility, floor or parking claim follows from the map point. |
| `PHD_YEAR`, `SPECIALIST_STATUS` | Final doctorate award date and formal specialty particulars | MU Varna publishes a 2022 dissertation abstract and procedure; clinic profiles confirm possession of the research degree. The abstract year is shown as research history, while the award year and formal clinical specialist status remain unconfirmed. |
| `EQUIPMENT_DETAILS` | Actual device/model and approved applications | Only the service direction is described; no brand or technical claims. |
| `NHIF_SCOPE` | Approved scope and practical conditions | Neutral published cooperation fact; no blanket coverage promise. |
| `FIRST_VISIT_REQUIREMENTS`, `APPOINTMENT_DURATION` | Approved preparation and timing | Ask during arrangement; no fixed duration, mandatory X-ray or invented document list. |
| `CHILD_AGE_RANGE`, `CHILD_VISIT_FORMAT` | Confirmed ages and visit arrangements | Ask the doctor; no parent-presence, anxiety or anaesthesia guarantees. |
| `CHILD_EVENT_DETAILS` | Age, group size, duration, venue, date, language and parental participation | Programme enquiry only; no schedule or Event schema. |
| `COURSE_PROGRAM`, `COURSE_FORMAT`, `COURSE_DURATION`, `COURSE_LANGUAGE`, `COURSE_LOCATION`, `COURSE_NEXT_DATE`, `COURSE_PREREQUISITES`, `COURSE_CERTIFICATE_INFO` | Approved course details | Ask for current information; no invented programme, date, certificate, credits, places or patient practice. |
| `LEGAL_ENTITY`, `LEGAL_ID`, `LEGAL_ADDRESS`, `PRIVACY_CONTACT` | Operator/controller identity and approved privacy contact | Draft legal pages; noindex. Dentiko is not assumed to be the operator. |
| `DATA_RETENTION_POLICY`, `INQUIRY_RECIPIENT`, `PROVIDER_CONFIG` | Legal basis, recipients, retention/deletion and approved future server transport | Automatic server delivery remains blocked. The separate local composer only prepares a user-reviewed mailto/clipboard draft and does not use this transport. |
| `CONSENT_LOG_RETENTION_DAYS`, `GOOGLE_PROCESSING_AND_TRANSFER_REVIEW` | Approved journal retention, durable storage and Google processing/transfer review | Real GA4 stays disabled. No approved legal retention period is invented. |

## Deliberately excluded claims

No prices, offers, appointment slots, patient reviews, patient counters, awards, emergency promises or guaranteed clinical outcomes. No additional services inferred from continuing education. No DDS/DMD equivalence inferred from a research doctorate. No current academic post or registration number inferred. No automatically copied photographs or patient images. Doctor portraits were subsequently retrieved from labelled official profiles only after the user explicitly requested real photograph use in the local preview.

The 2022 journal establishes scientific correspondence only. The same address appears independently beside the doctor’s full name in a 2023 clinical programme list (S14). That additional source supports a local draft recipient candidate, but does not establish current appointment use or privacy-contact approval. The candidate remains needs-confirmation and approvedForPublic false. The past masterclass on 1 February 2025 concerns restoration of children's teeth; it is not the instrument-removal course and does not provide its programme or dates. The clinic address does not automatically become a course/event venue.

## Preference behaviour requiring final policy review

A later user instruction adds remembered site language alongside the existing theme preference. The implemented `stanev_locale` cookie stores only one of four locale codes for up to 180 days after an explained explicit selection and acknowledged preferences permission. Bare URLs use the valid choice through a private non-cacheable 307; explicit language URLs remain authoritative. Mere visits create no language cookie, and withdrawal or invalid/expired permission removes it. This is implemented behaviour to include in the operator’s final legal review, not a new claim that the draft policies or privacy contact are approved. The appointment composer’s communication language remains transient and independent.

## Review procedure

1. Confirm common facts and contact usage with the owner.
2. Have the doctor review clinical explanations and terminology in every language.
3. Obtain human editorial review of Bulgarian, Russian and French translations, particularly professional terminology and legal wording.
4. Fill the legal/controller details and approve policies against the actual enabled configuration.
5. Obtain rights and subject permissions for each real image; record them in the media manifest.
6. Change approval statuses and page publication states only after evidence is supplied, then run strict public preflight. Keep incomplete course/event pages out of indexable clusters.

The preview and mock tests demonstrate implementation behaviour. They do not demonstrate the behaviour of a real external Google SDK or constitute legal approval of a future deployment.

## Real portrait research update

The user explicitly requested a genuine doctor photograph for the local site preview on 12 November 2026. Two official profile sources were checked; no generated person or stock portrait is used. The source pages associate the photographs with Dr. Stanev. The attribution comes from those page contexts, not face recognition.

- Hero candidate: `/images/dr-nikolay-stanev-portrait.jpg`, 1703×2560, 233,055 bytes. This is the exact `source_url` returned by public WordPress media attachment 793 on the Prof. Andreeva site. The page’s `<picture>` displayed a crop of the same published attachment. The large image was discovered through the published media API, not guessed. Recommended composition: a 4:5 frame and focal point 50%/38%, retaining the face with a neutral background.
- Secondary small portrait: `/images/dr-nikolay-stanev-dentiko-portrait.jpg`, 400×600, 180,601 bytes, linked from the labelled Dentiko doctor profile. It can support a smaller biography composition; do not upscale it for a large desktop hero.
- The biography page’s supplied 860×940 crop is retained as `/images/dr-nikolay-stanev-andreeva-portrait.jpg`, 77,767 bytes, with provenance in the media manifest.

The original attachment metadata credits **Daniela Bogdanova**, with copyright notice **Daniela Bogdanova Photography**. This is a published credit, not a publication licence. The Dentiko photograph’s author remains unknown. Subject publication consent and copyright permission for reuse remain unconfirmed for both sources. `approvedForPublic` stays false for every media asset. Explicit user permission for local preview use does not demonstrate permission from the copyright holder; `PHOTO_RIGHTS` therefore still blocks public readiness. Source clinic names and upload paths are provenance only and do not establish a current place of practice or a photograph date.
