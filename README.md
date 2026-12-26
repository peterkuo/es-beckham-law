# ES Beckham Law vs IRPF (`es-beckham-law`)

**Live App**: https://peterkuo.github.io/es-beckham-law/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable calculator for expatriates and relocated workers in **Spain (`ES` region only)**. Compares Spain's Special Expat Tax Regime (**Beckham Law**, Art. 93 LIRPF: flat **24%** up to €600,000 / **47%** above, 0% on foreign passive income) against **Standard Progressive IRPF** across Madrid, Catalunya, and General scales, and calculates your exact break-even salary and 6-year cumulative impact.

> **Disclaimer**: For local estimation reference only — not official legal, tax, or financial advice. Models 2025–2026 Spanish Art. 93 LIRPF, Ley 35/2006 State + Regional IRPF scales (Madrid, Catalunya, AEAT General), savings tax (19%–30%), and 2026 employee Social Security cap (€61,214 base at ~6.50%).

## Features

- **Instant Break-Even & 6-Year Impact**: Adjust gross annual salary (€15k–€2.00M) and foreign passive income (€/yr) to see annual tax savings, effective rate difference, 6-year cumulative impact, and exact break-even salary.
- **Autonomous Community Scales**: Compare Madrid (lower regional brackets), Catalunya (higher regional brackets), and General AEAT standard brackets (19%–47%).
- **Interactive Annual Tax Curve**: Pure inline SVG chart comparing Beckham Law vs Standard IRPF with break-even marker and scrub/tap salary inspection.
- **Advanced Options in Help (`?`)**: Toggle IRPF dependent child allowance (`€5,550` vs `€7,950` minimum) and Spanish Social Security vs A1 posted exemption.
- **100% Local & Offline**: All inputs stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports Spanish (`es`) and English (`en`) UI per `(A)`-class region-specific Beta rules (`ES`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/es-beckham-law/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
