# TM Bhinder – Class 10 Mathematics Interactive Workbook & Board Exam Practice 2027

**TM Bhinder | Interactive Learning & AI Education Solutions**

A 100% static, browser-based Class 10 Mathematics workbook, visual lab suite, practice assessment engine, and BISE Matric Mock Examination 2027 trainer aligned with the **PECTAA Mathematics Grade-10** curriculum and **Revised ALP Exclusion Register** for **Units 4, 5, and 6 only**.

---

## Key Architecture Highlights

- **100% Static Frontend**: Built with React 19, Vite, Tailwind CSS v4, and KaTeX.
- **Zero Backend & Zero API Keys**: No Gemini API calls, no server endpoints, no Firebase/Supabase, no login, and no environment secrets required.
- **Offline-Ready Math & Data**: All 54 practice/exam questions, worked examples, formulas, ALP syllabus rules, and KaTeX font files are bundled locally into `dist/`.
- **Browser Persistence**: Student progress, topic completion, solved exercises, flagged questions, and exam score history persist automatically in browser `localStorage` (`tmb_math10_bise2027_v1`).
- **Printable Exam Papers & Result Sheets**: Built-in print stylesheets generate clean PDFs / printed question papers (with optional teacher answer key) and diagnostic result sheets.

---

## Syllabus Scope (Strict Revised ALP Compliance)

| Unit | Chapter Title | Retained Topics & Exercises |
| --- | --- | --- |
| **Unit 4** | Functions and Graphs | Sections 4.1–4.4; Exercises 4.1 & 4.2; Review Ex 4 (Q1–Q8) |
| **Unit 5** | Algebraic Fractions | Sections 5.1–5.2 & 5.3 (Type i only); Exercises 5.1–5.3 & 5.4 Q1 (i–iii); Review Ex 5 (Q1 i–vi, Q2, Q3, Q4 i–ii) |
| **Unit 6** | Vectors in Plane | Sections 6.1–6.5; Exercises 6.1 & 6.2; Review Ex 6 (Q1 i–vi, Q2–Q5) |

---

## Local Development & Production Build

Requires **Node.js 20+** (Node 22 recommended).

```bash
# Install dependencies
npm install

# Run local development server (http://localhost:3000)
npm run dev

# Type-check TypeScript
npm run lint

# Build production static site into ./dist
# Uses base path /class10-maths-interactive-workbook/
npm run build

# Preview production build locally
npm run preview
```

---

## GitHub Pages Deployment

This repository is pre-configured for free public hosting at:

`https://<your-github-username>.github.io/class10-maths-interactive-workbook/`

1. Create a public GitHub repository named **`class10-maths-interactive-workbook`**.
2. Push all project files to the **`main`** branch.
3. In GitHub, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` automatically installs packages, runs `npm run lint`, builds `dist/` with `npm run build`, and publishes the live site.
