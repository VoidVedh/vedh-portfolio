# VEDH — Computer Engineer (Persona 5 2D Game UI Portfolio)

A full-bleed 2D Persona 5–styled developer portfolio for **Vedh Jayesh Naik** (Computer Science & Engineering student at ITM Kharghar). Built with pure semantic HTML5, modern CSS, inline vector SVGs, and zero-dependency vanilla JavaScript.

Live on Vercel: [https://vedh-portfolio.vercel.app/](https://vedh-portfolio.vercel.app/)

---

## Key Features

- **Full-Bleed 2D Game Menu Screen**: High-contrast crimson red (`#E60012`), pitch-black diagonal slashes, comic halftone dot wedges, angular white speed shards, overlapping starbursts, ransom-note `VEDH` cutout typography, angled `PROJECTS / SKILLS / ABOUT / CONTACT` menu banners, and corner `CONFIDANT` / `PHANTOM` badges.
- **Interactive Persona 5 Sub-Screens**: Native `<dialog>` modal sub-screens with View Transitions API slash cuts, keyboard navigation (`ArrowUp`/`ArrowDown`/`Enter`/`Esc`), and hash routing (`#projects`, `#skills`, `#about`, `#contact`).
- **Verified Portfolio Content**:
  - **Projects**: ChatApp (Live), AIUI (Ongoing), Quishing & URL Risk Scanner, SportXtreme Events Platform (Live Startup), Right Raise (SIH 2024 · PS 1613), Amazon SQS & SNS Architecture, Docker Compose Multi-Container Stack, and C++ DSA.
  - **Skills**: Programming, Web Development, Cybersecurity, Cloud & Tools, Languages, and Currently Learning tracks.
  - **About (Confidant Dossier)**: Bio, Education timeline, Guiding Lines, and a P5 Art / Real Photo toggle.
  - **Contact (Calling Card)**: One-click email copy and accessible contact form with deferred `:user-invalid` validation.
- **Synthesized Retro UI SFX**: Built-in Web Audio API menu hover, confirm, and back sound effects with an instant `SFX: ON / OFF` toggle.

---

## Local Development

```bash
python3 -m http.server 3000
```

Open [http://localhost:3000](http://localhost:3000).

## Deployment

```bash
vercel --prod
```
