# Dexterous Endoscopes — Interactive 3D Web Redesign

A modern, high-precision Swiss MedTech redesign of [dexterousendoscopes.com](https://www.dexterousendoscopes.com/) featuring a custom real-time **Three.js Variable Stiffness ENTscope**, interactive clinical proof modules, a Hospital OR ROI calculator, and a built-in 1-click **3D Hero Video Exporter** (`/studio`).

## Highlights
- **Real-Time 3D WebGL ENTscope Hero (`/` & `/technology`):** Procedural medical titanium handle, helical braided variable-stiffness shaft with custom GLSL stiffness-lock wave shader, X-ray frosted-glass working channel cutaway, sapphire micro-camera optics, dual high-CRI LEDs, articulated serrated micro-grasper forceps, and crimson surgical laser fiber.
- **Interactive Clinical Proof (`/clinical-need` & `/`):** Live Rigid vs. Soft vs. Variable-Stiffness comparison simulator, interactive larynx vocal-fold dissection hotspot diagram, and an interactive Hospital OR Savings Estimator (`CHF 100/min` benchmark).
- **Complete Multi-Page Experience:** Home (`/`), Clinical Need (`/clinical-need`), Technology (`/technology`), Team (`/team`), News & Articles (`/news`, `/news/:slug`), Careers (`/careers`), Contact (`/contact-us`), Legal (`/privacy-policy`, `/terms`), and the 3D Video Studio (`/studio`).
- **Vercel-Ready:** Includes `vercel.json` SPA rewrites, immutable asset caching, and Vite manual chunk splitting (`react-vendor`, `three-vendor`, `icons-vendor`).

## Local Development
```bash
npm install
npm run dev
```

## Deploy to GitHub & Vercel
1. Initialize Git and push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial Dexterous Endoscopes 3D redesign"
   git branch -M main
   git remote add origin https://github.com/<your-username>/dexterous-endoscopes-redesign.git
   git push -u origin main
   ```
2. Open [vercel.com/new](https://vercel.com/new), import your GitHub repository, and click **Deploy** (Vite build command `npm run build` and output directory `dist` are auto-detected, and `vercel.json` handles all client-side routes automatically).
