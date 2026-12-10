# MilitarySmartCards.com

A free, open-source, up-to-date guide to using a DoD Common Access Card (CAC) on
personal Windows 11, macOS, Linux, ChromeOS and mobile devices.

**Unofficial resource. Not affiliated with or endorsed by the U.S. Department of Defense
or any military branch.** Not affiliated with MilitaryCAC.com. Always verify guidance
against the official sources listed on the site's
[Resources page](https://militarysmartcards.com/resources/).

## What's covered

- Getting started: what a CAC is, which certificate to pick, what you need
- Card readers: CCID, USB-C, TAA, recommendations by type (no affiliate links)
- DoD certificates: DISA InstallRoot, the community tool
  [fossroot](https://github.com/danielneustadter/fossroot), manual bundle import, verification
- Setup guides: Windows 11, macOS, Linux, ChromeOS and mobile
- Browsers: Edge, Chrome, Safari and Firefox (security devices, OS trust)
- Signing PDFs and S/MIME email
- Air Force EITaaS VDI
- Troubleshooting, FAQ, official resources, about

## How the site is built

There is no build step. The site is plain static files served as-is:

```
index.html                 Home (OS auto-detect, quick start, top issues)
<section>/index.html       One folder per page, so URLs stay /troubleshooting/ etc.
setup/windows|mac|linux/   OS setup guides
404.html                   Uses absolute paths (/css/..., /js/...)
css/style.css              All styles, light and dark theme
js/main.js                 Progressive enhancements: theme toggle, copy buttons,
                           search, expand/collapse, OS detection
search-index.json          Client-side search index (one entry per section)
assets/og-image.png        Social preview image
favicon.svg, robots.txt, sitemap.xml, CNAME
```

- Vanilla HTML, CSS and JavaScript. No frameworks, no npm, no CDN scripts, no web fonts
  (system font stack), no analytics, no cookies.
- Every page works without JavaScript. JS only adds the theme toggle, copy buttons,
  site search, "expand all" on troubleshooting, and OS highlighting on the home page.
- Header, sidebar navigation and footer are copied into every page. If you add or
  rename a page, update the navigation in **every** `.html` file, plus `sitemap.xml`
  and `search-index.json`.

### Search index format

`search-index.json` is an array of objects:

```json
{ "u": "/troubleshooting/#pin", "t": "Troubleshooting", "s": "Section heading", "x": "Plain text of the section" }
```

When you change page content, update the matching entries (or regenerate them with any
script that strips tags from each `h2` section and each `<details class="fold">`).

## Previewing locally

Pages use root-relative links (`/css/style.css`), so open them through a local web
server rather than `file://`. Any static server works, for example the one built into
your editor, `python -m http.server`, or `npx serve` if you have those installed.

## Hosting

The `CNAME` file targets GitHub Pages at `militarysmartcards.com`. Any static host
(Cloudflare Pages, Netlify, S3) can serve the folder as-is.

## Contributing

Corrections are welcome, especially when DISA adds or retires certificate authorities,
tools are renamed, or steps drift on new OS releases. Open an issue or pull request.

House rules for content:

- Link to official download pages (cyber.mil, vendor sites), never to direct binaries or mirrors.
- Never add steps that ask users to enter a PIN anywhere but their local OS prompt.
- Label anything unofficial, including fossroot, as community software.
- Do not state version numbers that have not been confirmed from an official source.
- No em-dash or en-dash characters; use a hyphen, colon or comma.
- Update "Last reviewed" in every page footer after a full review.

## License

MIT. See [LICENSE](LICENSE).
