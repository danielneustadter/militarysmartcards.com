# MilitarySmartCards.com

A free, open-source, modern guide to using your DoD Common Access Card (CAC) on
personal Windows, macOS, and Linux computers — a from-scratch, plain-English rewrite
of the kind of community CAC resource servicemembers have relied on for years.

**Not an official DoD website.** Not affiliated with or endorsed by the DoD, DISA, or
DMDC, and not affiliated with MilitaryCAC.com. Always verify guidance against official
sources (see the site's [Resources page](https://militarysmartcards.com/resources/)).

## What's covered

- Getting started: what a CAC is and what you need
- Choosing a smart card reader
- Installing DoD certificates (Windows / macOS / Linux)
- OS setup guides: Windows 10/11, macOS, Linux & ChromeOS
- Browser setup: Edge, Chrome, Safari, Firefox
- Signing PDFs and S/MIME email
- CAC on phones & tablets
- Troubleshooting, FAQ, and official resource links

## Development

Built with [Astro](https://astro.build) as a fully static site. No frameworks, no
tracking, no external requests.

```sh
npm install
npm run dev      # http://localhost:4330
npm run build    # static output in dist/
```

## Contributing

Corrections and updates are welcome — especially when DISA rotates certificate
authorities, tools get renamed, or steps drift on new OS releases. Open an issue or a
pull request.

## Security notes for contributors

- Never link to certificate downloads anywhere except `public.cyber.mil` / DISA.
- Never add instructions that ask users to enter a PIN anywhere except their local OS prompt.
- No analytics or third-party scripts.

## License

MIT — see [LICENSE](LICENSE).
