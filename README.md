# Plate Nine Barbell Club

> **Learn to lift it properly.**  
> An interactive, 3D-enhanced static website for a small, coached strength gym in Indiranagar, Bengaluru.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=222)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?style=flat-square&logo=three.js&logoColor=white)
![Zero Build](https://img.shields.io/badge/Build-Zero%20Step-06606e?style=flat-square)

---

## Highlights

- **3D Interactive Hero Scene (`three-hero.js` & `hero-props.js`)** — Custom Three.js gym scene with procedural props and graceful fallback styling if WebGL is unavailable.
- **Interactive 3D Barbell Loader (`three-bar.js` & `bar-model.js`)** — Load pairs of **25 kg, 20 kg, 15 kg, 10 kg, and 5 kg** bumper plates onto a 20 kg Olympic barbell, watch the live total update in `kg`, remove individual plates, or empty the bar.
- **Four-Week Foundations Roadmap** — Clear progression across the squat, press, deadlift, and full lifts.
- **Interactive Weekly Timetable** — Day-tab switcher (`Mon`–`Sun`) highlighting daily *Foundations*, *Strength*, and *Open floor* sessions.
- **Coaches & Floor Showcase** — Tilt-responsive gallery cards (`assets/coach.webp`, `assets/floor.webp`).
- **Simple Monthly Pricing & Booking Dialog** — Accessible `<dialog>` booking flow for a free introductory session (demo mode; nothing is sent externally).
- **Smooth Motion & Accessibility** — Scroll-progress indicator, staggered reveal animations (`motion.js`), live ARIA announcements for the barbell total, and semantic HTML throughout.

---

## Project Structure

```text
plate_nine_gym/
├── index.html          # Main landing page & semantic layout
├── styles.css          # Theme, layout, responsive rules & transitions
├── app.js              # Barbell state, day tabs & booking dialog logic
├── motion.js           # Scroll progress, reveals & tilt interactions
├── three-hero.js       # 3D hero scene controller
├── hero-props.js       # Procedural 3D gym props
├── three-bar.js        # 3D barbell loader controller
├── bar-model.js        # 3D barbell & bumper plate geometry
├── assets/
│   ├── coach.webp      # Coach photography
│   └── floor.webp      # Gym floor photography
└── vendor/
    └── three.module.min.js  # Bundled Three.js ES module (no CDN required)
```

---

## Run Locally

Because the site uses ES modules and an import map for bundled Three.js, serve it over HTTP rather than opening `index.html` directly via `file://`:

```bash
# Node.js
npx serve .

# or Python 3
python -m http.server 8000
```

Then open `http://localhost:8000`.

---

## Deploy

This is a **100% static site** with no build step, backend, or API keys required. You can deploy the root directory directly with:

- **GitHub Pages** — *Settings → Pages → Deploy from branch (`main` / root)*
- **Netlify / Vercel / Cloudflare Pages** — connect the repository with no build command and publish directory `.`

---

## Notes

- Fonts: **Khand** and **Archivo** via Google Fonts.
- Three.js is vendored locally in `vendor/three.module.min.js` for fast, reliable loading.
- Demo content: names, prices, timetable slots, and the booking form are example data.
