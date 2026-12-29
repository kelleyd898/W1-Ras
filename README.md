# PrintGuide by V S Developer

## Vercel par upload

- Ad ka Final URL https://printmedia-lac.vercel.app/guide hi rakhein. Is page ka heading “Printer setup, made simple.” hai.
- ZIP ko ek alag, khali folder mein extract karein. Vercel mein wohi folder project root hai jisme vercel.json aur public/ saath hain. Sirf public/ ki files ko purane project mein mix na karein.
- Dono folders zaroor rakhein. public/guide/ mein ad landing page hai. public/guides/ mein article list aur saare 18 articles hain. Kisi folder ka naam na badlein.
- Existing project ka backup lein. Naye source se pehle preview banayein. Vercel mein framework Other, build command khali aur output public rakhein.
- Preview mein /guide ko seedha kholkar refresh karein. Menu se ek article kholein, phir About, Test page aur Saved guides check karein. Sahi preview ko production mein deploy karein. Public URL ko dobara check karein.

## Vercel deployment

This is a complete static website for the existing host https://printmedia-lac.vercel.app. The home page and the guide hub have separate page content. The public destination remains https://printmedia-lac.vercel.app/guide.

1. Back up the current source and note the last working Vercel deployment before changing anything.
2. Extract this archive. The Vercel project root should contain vercel.json and the public folder side by side. Start with a clean branch or folder, so old pages, scripts, tracking snippets, chat widgets and forms do not carry over.
3. Use the existing project's Git connection. Select the directory containing vercel.json as Root Directory. The preset is Other, the build command is empty, and the output directory is public. No package installation or environment variables are needed.
4. Create a preview deployment first. Check the root, /guide, /guides, /test-page, /about, /contact and /privacy. Follow the steps in the launch checklist below. Open an article, mark a step complete, save the guide and find it again on /saved. Confirm that search and the print dialog work. Check the business address before publishing.
5. After verification, promote the reviewed deployment to the existing production project. Check the exact production links in a signed-out browser. Do not use a login-protected preview as a public destination.

## Launch checklist

- The new package keeps /guide and / as different pages. /guide has a symptom selector. Confirm both pages show the intended publisher and that a model page opens directly as an article.
- Verify that the postal address is current, receives correspondence, and belongs to the publisher. Do not use a private account login as the public email address.
- Check the exact production URLs in the existing campaign and its assets. If your account is read-only, keep a list of locked items. A website release does not change stored ads. Do not claim to have changed any locked ad, asset or account setting.
- Confirm the same content opens with and without campaign parameters, on mobile and desktop, in a fresh signed-out session. Test /guides/connect-printer-to-wifi, /guides/new-printer-setup, /guides/printer-offline, /guides/print-and-scan, /guides/stuck-print-queue and /test-page individually.
- Search for "printer offline", "paper jam" and "test page". Check a saved article, remove it, reset the step checklist and confirm the native print preview. Test an unknown path for a genuine 404 response.
- Check host-level redirects, any separate tracking, contact endpoints and integrations in the existing project. Review any old contact data separately under the applicable privacy commitments. This ZIP does not alter or delete it.
- Only describe completed, verifiable changes in a review request. Account approval and eligibility are up to the advertising platform.

## Files and edits

- The landing page is public/guide/index.html at /guide. The separate article list is public/guides/index.html at /guides. Each article has its own public/guides/<slug>/index.html. All page URLs work from the site root.
- Keep the two folders separate. Every route uses its own page. vercel.json maps /guide directly to /guide/index.html, including when a campaign query string is present. There is no redirect from /guide to /guides.
- Each prior flat .html link and each known /guide/<slug> or /guide/<slug>.html article link has a temporary redirect to its matching page. Current internal links go straight to the intended routes. Other missing URLs should return the supplied 404 page.
- When adding a new guide, create its directory and index.html file, add a matching rewrite to vercel.json and update the searchable list and saved guide rows. Keep the existing 404.html in the public folder.
- Edit the HTML directly. If an article title, route, topic or keywords change, also update public/assets/catalog.js, the links to it and public/sitemap.xml. Preserve a guide slug when possible so existing browser bookmarks keep working.
- Styles, the search and bookmark code, the illustration, the mark and the local DM Sans files and license are in public/assets. The site uses no remote scripts or hosted fonts.
- Search the project for V S Developer and First Floor, A-44 to review publisher information. The trade name is the publisher name. PrintGuide is the editorial title. Contact is by post. If adding an email, use a monitored business address and update the contact and privacy pages.
- The intended host appears in canonical and social metadata, sitemap.xml and robots.txt. Verify the host stays correct. Do not copy the metadata unchanged to an unrelated domain.
- The privacy notice describes the supplied code. Check host-level analytics, redirects, integrations and log handling separately. If you change data practices, update the notice to match before release.

## Checks

- Use Vercel Preview to check direct requests to the routes. Double-clicking HTML files from disk will not resolve the site-root asset paths.
- Browser bookmarks are local to the browser profile and origin. Checklists are page-level controls. Print buttons open the native print interface. No visit triggers a print, software install, scan or network test.
- The source contains no ad tags, call forms, phone links, remote access, live chat, or payment flows. Keep private operating notes outside public.
- See https://vercel.com/docs/project-configuration/vercel-json and https://vercel.com/docs/builds/configure-a-build for host settings.

## Release checks

| Path | Expected result |
| --- | --- |
| / | Printer guides, made simple. |
| /guide | Printer setup, made simple. |
| /guide?utm_source=google | Identical landing page on /guide |
| /guide#wifi | Wi-Fi connection topic on the landing page |
| /guides | All printer guides |
| /guides/printer-offline | Bring an offline printer back online |
| /guide/printer-offline.html | Same offline article through its legacy link |
| /test-page | Print a test page |
| /saved | Saved guides |
| /about | About PrintGuide |
| /contact | Contact & corrections |
| /missing-example | HTTP 404 |

If a preview is correct and production is different, confirm the domain points to the deployment you promoted. Check the Vercel project root, project redirects and deployment output. Publish only the public directory as website content. Keep these notes in the project root, outside public.
