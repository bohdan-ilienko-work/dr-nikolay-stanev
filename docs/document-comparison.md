# Source document comparison

Reviewed on 12 November 2026. The four supplied files were read as project source material. The user's chat request defines the authorised work; the implementation requirements in the source documents apply to this website only.

## Files and method

- `Dr_Nikolay_Stanev_Website_Spec_v1.md` — primary requirements.
- `Dr_Nikolay_Stanev_Website_Spec_v1.docx` — all 856 body paragraphs extracted from `word/document.xml`, including table cells.
- `Dr_Nikolay_Stanev_Cookies_Analytics_Addendum_v1.md` — consent and analytics requirements supplement.
- `Dr_Nikolay_Stanev_Cookies_Analytics_Addendum_v1.docx` — all 108 body paragraphs extracted from `word/document.xml`, including table cells.

The comparison removed Markdown presentation syntax, link destinations, code-fence markers, whitespace, and table separators. No DOCX scripts, macros, embedded objects, or external relationships were executed or followed.

## Result

The main DOCX adds a designed cover and a linked contents list. Its body, from “1. Project goals and scope” onward, matches the Markdown requirements. The only remaining normalised differences are nine plain-text Markdown bullet markers; there are no substantive requirement differences.

The consent addendum DOCX body matches the Markdown addendum after presentation normalisation. There are no substantive differences.

The addendum explicitly updates the main specification's rules for analytics preparation, consent-aware theme persistence, and cookies. Consequently, the implementation includes CookieConsent and mock analytics while real Google services remain disabled. This is the documented scope update, not a decision to connect Google.

## Development and publication

The required local development can be complete with visible preview placeholders. Publication remains blocked by owner approval of clinical text/translations, image rights, legal/operator information, domain, and any future real transport or analytics configuration. No missing details are replaced by invented facts.
