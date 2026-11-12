# Translation review — 12 November 2026

English is the original editorial drafting language for this project. Bulgarian, Russian and French page content was produced by a separate economical language-model pass at the user's request. The interface dictionaries were drafted separately. This document records an independent agent audit and targeted corrections. It is not a human translator's approval, a doctor's medical sign-off, or legal review.

## Coverage checked

- All 20 English source pages and all 60 translated pages are present, including the full privacy, cookies and legal pages.
- Route IDs, paths, page statuses, dates, medical-review fields, related links, placeholder keys, section counts and FAQ counts agree with the English source.
- Main metadata fields and section headings are nonempty. The two empty French prosthodontics headings were repaired and the misplaced heading text removed from preceding paragraphs.
- No missing-translation draft or paragraph-level English fallback remains. Original Bulgarian organisation names, the original historical event title and technical storage/endpoint names are intentional exceptions to otherwise translated text.
- The seven service directions remain distinct; root canal care and microscope use remain separate. Local anaesthesia is distinguished from sedation/general anaesthesia, and prosthodontics from orthodontics.
- The biography retains the confirmed 2012 graduation, an undated research doctorate, the continuing-education subjects and the original organisation names. No formal specialist status or doctorate year is invented.
- The separate teaching event remains historical: Varna, 1 February 2025. It does not provide the instrument-removal course's date or programme.
- Policies retain inactive real analytics, separate optional preferences, the necessary consent record, theme TTL, consent withdrawal, mock decision logging, privacy rights and the missing legal/controller fields.

## Material errors corrected

1. “Works with the NHIF” had become employment “at/for” the fund in the translations. The wording now describes cooperation, without asserting employment or universal coverage. The Russian copy uses the Bulgarian fund’s established acronym.
2. “Separated instruments” had been translated literally as detached/separated instruments. Course wording now uses the local equivalents of “broken instruments” in Bulgarian and Russian and “fractured instruments” in French.
3. The Russian historical event title had incorrectly changed “children's teeth” to “children's homes”. The original Bulgarian event title was restored with an accurate Russian explanation.
4. Bulgarian copy now uses the dental term for crowns. Russian copy now uses the established term for motivational interviewing.
5. Russian “withdrawal” in the cookies policy had been rendered as financial withdrawal. It now means withdrawal of consent. The French copy now names the Bulgarian Commission for Personal Data Protection accurately.
6. Negative answers about microscope dentistry had become “number one” in Bulgarian and “№” in Russian. Both now start with an explicit “No”.
7. “Free medical text” had become “free-of-charge medical text”. The form explanations now correctly describe the absence of an unrestricted field for medical descriptions.
8. The consent-journal failure sentence was clarified in all languages, including the English source: failure while recording a new permission keeps analytics off. A new permission record itself is not a failure. Withdrawal applies immediately even when the journal is unavailable.
9. Selected literal headlines and qualification descriptions were corrected where the translation changed meaning (appointment “delivery”, appointment “assignment”, construction as building work, invented faculty attribution, and a research degree described as a current research programme).

## Remaining approvals

The text is an implementation draft. All clinical pages continue to have `medicalReviewStatus: pending`, `reviewedBy: null` and `reviewedAt: null`. All original source facts retain owner-publication approval flags as false. No page was promoted to published as a consequence of this audit.

A human editor familiar with Bulgarian dentistry should check Bulgarian usage; native editorial review is needed for Russian and French, and a dentist must approve the clinical terminology in every language. The operator must approve the privacy/legal text against the final enabled data flows. Some literal phrasing may still benefit from that editorial pass. These approvals remain publication gates in `docs/content-gaps.md`; they do not prevent complete local preview implementation.

## Automated audit result

Four locales × 20 pages = 80. No ID/path/status/placeholder/medical-review-field mismatch, missing section heading, empty metadata field or section/FAQ count mismatch found after the targeted corrections. No source data or unconfirmed qualification was added to make the translations appear more complete.
