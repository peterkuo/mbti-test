# MBTI Quick

[Live site (pending GH publisher)](https://peterkuo.github.io/mbti-test/) · [Public App Directory](https://peterkuo.github.io/webApps/)

A free, local-first, no-login **60-question Jungian personality assessment** with an interactive **8 cognitive-function SVG radar chart** and **16×16 compatibility matrix**. Works offline on phones, tablets, and desktops without email walls, ads, or paywalls.

> **Independent educational tool:** Based on Jungian cognitive function concepts. Not affiliated with or endorsed by The Myers-Briggs Company.

## Key Features

- **Open-box interactive sample:** Immediately explore all 16 personality types (default `INTJ · Architect`), 4-axis preference spectrums, cognitive stacks (`Dom · Aux · Tert · Inf`), and clickable 8-function SVG radar profiles—no test required first.
- **60-question bilingual quick assessment (`en` & `zh-TW`):** Balanced 15 items per axis (`E/I`, `S/N`, `T/F`, `J/P`) and even primary probing across all 8 Jungian cognitive functions (`Ni`, `Ne`, `Si`, `Se`, `Ti`, `Te`, `Fi`, `Fe`). Supports **One by one** focus mode (auto-advance + `1–5` / `←` / `→` shortcuts) and **5 per page** batch mode, with automatic `localStorage` draft saving.
- **Transparent scoring:** Blends 60% Grant functional stack prior (derived from 4-axis preferences) with 40% direct item-level cognitive function signals.
- **Radar overlay compare:** Overlay any of the 16 types on top of the current 8-function SVG radar chart.
- **16×16 compatibility matrix:** Symmetric harmony scores, shared conscious functions, complementary mirrors, natural strengths, and practical friction tips. Filter the 16-type directory by temperament (`NT`, `NF`, `SJ`, `SP`).
- **Shareable snapshot links:** Copies a compact numeric snapshot URL (`?type=...&p=...&f=...`) with zero personal data.
- **Local history & JSON backup:** Export or import saved test runs as JSON files, and clear local storage with an inline two-tap confirmation.

## Privacy & Page Views

All answers, results, and history remain strictly in your browser’s `localStorage`. No accounts, servers, or external CDNs are used.

On the official GitHub Pages site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/mbti-test/` using a fixed title and random cache buster. URL parameters (including `?type=...`), fragments, answers, and results are excluded. Local previews, offline launches, and downloaded HTML files skip counting.

## Updates, Install & Offline Use

Browser tabs check for a new release when opened or reloaded. An installed home-screen app keeps a separate copy and updates only when you tap **? → Check for updates and install** (reloads only when no unfinished quiz is active).

- **Offline single HTML:** Focus the page and press `Ctrl+S` / `⌘S`, or choose **? → Download offline HTML**. The downloaded file stays on its fixed version even when online.
- **iPhone / iPad:** Open in Safari → Share → Add to Home Screen → Add.
- **Android:** Open in Chrome → ⋮ menu → Install or Add to Home screen.

## Languages

The app shell, Help guide, update notices, and public directory labels support **18 languages** (`en`, `zh-TW`, `zh-CN`, `ja`, `ko`, `es`, `pt`, `fr`, `de`, `it`, `ru`, `tr`, `ar` RTL, `hi`, `bn`, `id`, `vi`, `th`). In `v001 · Beta`, the 60-question bank, 16-type profiles, and compatibility notes are complete in **English (`en`)** and **Traditional Chinese (`zh-TW`)**, with automatic English fallback for other locales.

## Development

Requires Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Open [http://127.0.0.1:4173/](http://127.0.0.1:4173/).

## Limitations

- Beta release (`v001 · Beta`): questionnaire content is currently EN/zh-TW only; 16 additional locales are planned before graduating from Beta.
- Personality indicators reflect self-reported tendencies for reflection and communication—not clinical diagnoses.

## Author and License

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md) · [Rights](docs/RIGHTS.md)
