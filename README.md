# Crest

**Know your chances before you apply.**
Crest helps Mongolian high-school students estimate their chances of admission to U.S. bachelor's programs and tells them what to improve.

🔗 **Live demo:** https://mongolia-to-ivy-compass.lovable.app
🎓 Built as the prototype for my B.Sc. thesis in Software Engineering at the Mongolian University of Science and Technology (MUST).

> ⚠️ Probabilities are estimates, not a guarantee of admission. This is a thesis prototype: all universities are **fictional** and all data is **mock data** stored in local state. No real backend exists yet.

---

## Why

Mongolian students applying to U.S. universities face three problems:

- **No local guidance.** Paid counselling is expensive, and most free "chance-me" tools assume an American high-school transcript.
- **Grades don't translate.** A 100-point MUST-style transcript has no obvious meaning on a 4.0 scale.
- **Single numbers mislead.** "You have a 31% chance" hides how uncertain that estimate really is.

Crest converts local grades, compares the student to each school's official **Common Data Set (CDS)** statistics, and returns a **probability range** instead of one number. It also returns concrete, explained recommendations on what to change.

## Screenshots

| Home | Result | Recommendations |
|---|---|---|
| ![Home](docs/screenshots/home.png) | ![Result](docs/screenshots/result.png) | ![Recommendations](docs/screenshots/recommendations.png) |

> Add your own screenshots to `docs/screenshots/`.

## Features

| Page | Route | What it does |
|---|---|---|
| Home | `/` | Hero, how-it-works, sample result, why Crest |
| Sign up / Log in | `/auth` | Registration with consent checkbox, Mongolian validation errors |
| Profile | `/profile` | 4-step form: grades (100-point, 5-point or custom scale, with live GPA conversion), SAT/ACT with a test-optional switch, TOEFL/IELTS/Duolingo with range checks, financial-aid toggle, autosave |
| Extracurricular activities | `/activities` | Up to 10 drag-to-reorder items with type, role, years, hours/week, level, and a 150-character description counter |
| Universities | `/universities` | Filter by ownership, test policy, aid policy (need-blind / need-aware) and deadline, then select schools to evaluate |
| Materials | `/materials` | Drag-and-drop upload or pasted text for main essay, supplemental essay and CV (PDF/DOCX ≤ 5 MB), 650-word counter, PII-removal notice |
| Result | `/result` | Per-school tabs: probability range, tier badge (reach / target / likely), gauge against the school's admit rate, factor breakdown, essay criterion scores (1–5), need-aware warning, missing-material state |
| Recommendations | `/recommendations` | **What-if analysis** sorted by gain with time estimates, plus essay revision suggestions that quote the student's own sentence |
| History | `/history` | Range-over-time chart, comparison of two evaluations, reporting of the real admission outcome |
| Account | `/account` | Edit profile data, delete materials or evaluations, permanently delete the account |
| Admin | `/admin` | Usage stats, tier distribution, popular schools, LLM error rate. No access to students' essays or profiles |

The whole UI is in **Mongolian (Cyrillic)**. Only test names, university names, file types and the terms *reach / target / likely / what-if* stay in English.

## How the probability is calculated

All logic lives in [`src/lib/probability.ts`](src/lib/probability.ts) and is covered by [`src/lib/probability.test.ts`](src/lib/probability.test.ts). No result on screen is hard-coded.

**1. GPA conversion (MUST 100-point scale → 4.0)**

| Score | 96–100 | 91–95 | 88–90 | 84–87 | 81–83 | 78–80 | 74–77 | 71–73 | 68–70 | 64–67 | 60–63 | 0–59 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Grade | A | A- | B+ | B | B- | C+ | C | C- | D+ | D | D- | F |
| Points | 4.0 | 3.7 | 3.4 | 3.0 | 2.7 | 2.4 | 2.0 | 1.7 | 1.3 | 1.0 | 0.7 | 0 |

GPA = Σ(points · credit) / Σ credit

**2. Component scores (each 0–1)**

| Score | Meaning | How it is computed |
|---|---|---|
| S_acad | Academics | The student's GPA percentile inside the school's CDS GPA distribution, linear within each bucket |
| S_test | Testing | SAT position (25th percentile = 0.25, 75th = 0.75, linear and clamped outside), averaged with the normalized English score |
| S_act | Extracurriculars | Average of a rule-based score (years, hours, role, level) and an LLM rubric score |
| S_essay | Essay | Mean of 5 rubric criteria (1–5) ÷ 5 |

**3. Weighting.** Each school's CDS importance levels (3 = very important … 0 = not considered) are normalized into weights:

```
w_i = importance_i / Σ importance
S   = Σ w_i · S_i
```

**4. Probability.** This is a logistic shift around the school's base admit rate p₀:

```
P = 1 / (1 + e^-(ln(p₀ / (1 − p₀)) + γ · (S − S₀)))      γ = 3.5, S₀ = 0.35
Range: P_min = P(S − 0.1),  P_max = P(S + 0.1)
```

**5. Tier.** The tier is reach if P < 35%, target if P is between 35% and 65%, and likely if P > 65%. If the range crosses a threshold, both tiers are shown (e.g. *target / likely*).

**6. What-if.** The app changes one input at a time (SAT +70, TOEFL +10, essay criterion +1), recomputes P, and ranks the changes by gain.

## Tech stack

- **Framework:** React 19, TypeScript, TanStack Start / TanStack Router, Vite
- **UI:** Tailwind CSS 4, shadcn/ui (Radix primitives), lucide-react icons
- **Forms & validation:** react-hook-form, zod
- **Charts:** Recharts
- **Testing:** Vitest, Testing Library, jsdom
- **Tooling:** Bun, ESLint, Prettier

## Project structure

```
src/
├── components/
│   ├── site/          # Nav, Footer, result widgets, autosave indicator
│   └── ui/            # shadcn/ui components
├── lib/
│   ├── probability.ts # GPA conversion, component scores, logistic model, what-if
│   ├── mock-data.ts   # 6 fictional universities with CDS-style statistics
│   ├── store.tsx      # app state (profile, activities, materials, evaluations)
│   ├── validation.ts  # zod schemas with Mongolian error messages
│   └── types.ts
├── routes/            # one file per page (file-based routing)
└── test/              # routing tests
```

## Getting started

Requirements: [Bun](https://bun.sh) (recommended) or Node.js 20+.

```bash
git clone https://github.com/Delger-Kh/crest-admissions.git
cd crest-admissions
bun install        # or: npm install
bun run dev        # or: npm run dev
```

Open http://localhost:8080.

| Command | Description |
|---|---|
| `bun run dev` | Start the dev server |
| `bun run build` | Production build |
| `bun run test` | Run unit and routing tests |
| `bun run lint` | Lint the code |

> Check `package.json` for the exact script names.

## Roadmap

The thesis design (Chapter 3) describes the production version of this prototype:

- [ ] Backend (PostgreSQL) with the designed ERD: users, profiles, activities, materials, evaluations, recommendations, LLM request log
- [ ] Real LLM essay and activity scoring with JSON validation, up to 3 retries, N-run averaging and hash-based caching
- [ ] Quote verification: drop any revision suggestion whose quote does not appear verbatim in the essay
- [ ] PII removal (name, email, phone) before any text leaves the server
- [ ] Real CDS data import for actual universities
- [ ] Calibration of γ and S₀ against students' reported outcomes

## Disclaimer

Crest gives **estimates, not guarantees**. Admission decisions depend on many factors that no model captures. All universities in this prototype are fictional, and all essay scores are mock values labelled «Жишээ үнэлгээ».

## Author

**Delger Khorolmaa** (Х.Дэлгэр). B.Sc. Software Engineering, MUST, 2027.
GitHub: [@Delger-Kh](https://github.com/Delger-Kh) · Email: delger.khorolmaa@gmail.com

---

<sub>The initial UI was scaffolded with [Lovable](https://lovable.dev). Changes pushed to `main` sync back to the Lovable editor.</sub>