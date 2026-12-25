# A Little Digital Surprise for Ange 🎉

An interactive, editorial-style birthday website crafted for **Ange** (January 3rd). Built with clean, zero-dependency HTML5, CSS3, JavaScript, and an original Web Audio API soundtrack.

## What's Inside

1. **Screen 1 — Mystery Introduction**: No spoilers! A floating, tactile studio invitation card with 3D geometric objects, parallax depth, rotating stars, and a secret CTA button. Even the browser tab title starts as `Psst... Ange 👀`.
2. **Screen 2 — Grand Birthday Reveal**: Cinematic pastel curtain transition unveiling animated kinetic typography (`HAPPY BIRTHDAY, ANGE!`), clickable bouncing letters, interactive rising balloons you can pop, floating 3D shapes, and a high-DPI confetti canvas.
3. **Screen 3 — Personal Birthday Message**: An elevated editorial letter card with stacked pastel paper layers, subtle washi tape, animated highlights, progressive fade-in paragraphs, a typewriter greeting, and a handwritten-style signature from **Mitsouka**.
4. **Screen 4 — Make a Wish (Cake & Candle)**: A pastel layered birthday cake with a flickering candle. Blow it out by clicking the candle, tapping the button, or optionally blowing into your microphone — watch curling smoke wisps, rising wish stars, confetti, and the message *"Que ton souhait se réalise, Ange !"*.
5. **Screen 5 — Interactive 3D Gift**: A pure CSS 3D floating gift box with satin ribbons and a sculpted bow. Clicking it flies the lid open, shines a warm light beam, fires a confetti explosion, plays a celebratory chime, and reveals the final message.
6. **Music ("Happy Birthday to You")**: A warm music-box / electric-piano arrangement of *Happy Birthday to You* in F Major synthesized directly with the Web Audio API — no external audio files needed. Includes a floating play/pause toggle and interactive sound effects (pop, blow whoosh, wish chime, gift fanfare).

## Project Structure

- `index.html` — All 5 screens, semantic markup, and custom inline SVGs
- `styles.css` — Color tokens, typography, responsive layouts, layered cake, 3D gift box CSS, and animations
- `audio.js` — *Happy Birthday to You* Web Audio API synthesizer + interactive sound effects
- `script.js` — Orchestration, parallax, kinetic letters, balloons, confetti physics, scroll reveals, candle/mic blow, and gift box state machine
- `fonts/` — Bundled local `.woff2` fonts (`Fraunces`, `Plus Jakarta Sans`, `Caveat`, `Space Mono`) + `fonts.css` for 100% offline fidelity

## Preview Locally

Double-click `index.html` to open it directly in any modern browser, or serve it with a local static server:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.

## Deploy & Share (Free, ~1 Minute)

- **Netlify Drop**: Drag the `happy-birthday-ange` folder onto https://app.netlify.com/drop to get an instant public URL.
- **Vercel / Cloudflare Pages / GitHub Pages**: Upload the folder as a static site (no build command needed; output directory is `.`).

## Accessibility

- Respects `prefers-reduced-motion` across CSS and JavaScript.
- Keyboard-accessible buttons, letters, gift box, and audio toggle with visible focus rings.
- Responsive across smartphones, tablets, and desktops.
