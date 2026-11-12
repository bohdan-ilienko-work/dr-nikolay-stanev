# Client preview

The [public preview](https://dr-nikolay-stanev-preview.emilevi4.chatgpt.site/en) returned HTTP 200 with `X-Robots-Tag: noindex, nofollow` in an independent HTTP request without cookies. Browser checks covered loading the doctor's page, opening the appointment dialog and returning from the root URL to `/en` after selecting English. The preview uses the Sites domain with Google services disabled.

## Project layout

- The main `dr-nikolay-stanev` repository contains the Next.js project. Its README describes local development on port 3000.
- The separate `dr-nikolay-stanev-preview` adapter packages a snapshot of the pages as a Sites Worker.

A dedicated Next.js build in `.next-sites-preview` uses the preview `SITE_URL` and disables indexing. The snapshot covers 80 localised pages, 404 and Open Graph responses, browser JavaScript, CSS and fonts, real photographs and WebP variants. The self-contained Worker serves the browser interface, local appointment composer and mock consent acknowledgement. It does not keep a permanent journal.

HTML and React Flight/RSC responses are copied byte for byte. Replacing the URL after the build broke the framed record lengths. A dedicated build with the correct origin and a regression test resolved the issue. The eight Worker tests, all 80 pages and the required assets passed verification. The Worker measured about 9.42 MB raw and 7.00 MB gzipped. Validation used a Node.js heap of 96 MiB.

## Deployment record

- Site `appgprj_6af6368ee0b081918a319e24b2fd0999`
- Adapter source commit `0f2db5e80e7cd822e16c9e9b0242d4643c6e4d75`
- Dedicated Next.js build `RHyiBXx1NWiVHOemDp97q`
- Saved version `appgprj_6af6368ee0b081918a319e24b2fd0999~appgver_36483fc6e4a481919aec2a5d590c0dd1`
- Deployment `appgdep_6af63cd48e3c819186e496733546ea98` succeeded.
- Audience revision 2 allows anyone with the link to open the preview.

Access credentials are excluded. Clinical text, photograph and logo rights, current email usage, legal details and course arrangements still require approval before the official launch. This review covers the interface and mock behaviour. Real message delivery and field Core Web Vitals require separate verification.
