# Mongolia To Ivy Compass

Build a clickable, responsive prototype web app called "AdmitPath" — a system that helps Mongolian high-school students estimate their chances of admission to US bachelor's programs and get improvement advice. This is a diploma (thesis) prototype: no real backend, all data is mock data in local state, but every screen must work and be navigable.

## LANGUAGE — VERY IMPORTANT

- ALL user-facing text must be in MONGOLIAN (Cyrillic): navigation, buttons, labels, placeholders, errors, empty states, tooltips, footer, page titles.

- Exceptions kept in English: "reach", "target", "likely", "what-if", test names (SAT, ACT, TOEFL, IELTS, Duolingo), university names, file types (PDF, DOCX).

- Spelling rules: always write «эсээ» (never «эссэ»); always write «хичээлээс гадуурх үйл ажиллагаа» in full (never just «үйл ажиллагаа»).

- Fonts must render Mongolian letters Ө ө Ү ү correctly. Use "Roboto Condensed" (700, uppercase) for headings and "Inter" for body text, both from Google Fonts with the cyrillic-ext subset. Verify Ө/Ү render in every heading.

## AESTHETIC (follow strictly)

Strictly monochrome, editorial, minimal — like a grayscale wireframe that became a polished corporate site.

- Palette only: #FFFFFF, #F2F2F2, #D9D9D9 (placeholder blocks/cards), #9A9A9A (captions), #2B2B2B (dark sections), #111111 (text, buttons, footer). No colors anywhere EXCEPT a tiny semantic accent for result levels: reach = #B54747, target = #C9A227, likely = #3E8E5E, used only as small dots/thin bars, never as backgrounds.

- Headings: very large, bold, condensed, UPPERCASE, tight letter-spacing (hero headline ~96px desktop / 48px mobile). Section titles uppercase bold, left-aligned, with a small gray caption aligned right on the same row.

- Buttons: solid black pill buttons with white text; secondary = outlined pill. Small, minimal top navigation: logo left, links center, outlined pill button right.

- Hero: full-width black-and-white photo (grayscale university building / students, use Unsplash with CSS grayscale filter) with a dark overlay, huge white uppercase headline, one black pill button. A row of 4 floating white cards overlaps the bottom edge of the hero (icon + short title + caption); the active/hovered card turns black with white text.

- Cards: rounded 10px, flat, light gray (#D9D9D9 or #F2F2F2), generous padding, grids of 3–4 columns on desktop, 1 column on mobile.

- Alternate section backgrounds: white → #F2F2F2 → dark #2B2B2B section with thin outlined cards (1px #555 border) and simple line icons (lucide-react) → black #111 footer with 4 columns and an email input.

- Inputs: minimal, underline style or thin 1px border, black focus state.

- Lots of whitespace, subtle hover transitions only, no gradients, no shadows except a very soft one on floating hero cards.

## PAGES (React + Vite + TypeScript + Tailwind + react-router; mobile-first, responsive)

Top nav on every page: Нүүр · Их сургуулиуд · Профайл · Материал · Үнэлгээ · Түүх, plus right-side pill button «Нэвтрэх» (or the user's initial when logged in).

1. **Нүүр** (/):

   - Hero headline «ЭЛСЭХ БОЛОМЖОО ӨРГӨДЛӨӨС ӨМНӨ МЭД», sub-caption «АНУ-ын бакалаврын элсэлт · Монгол сурагчдад», buttons «Үнэгүй эхлэх» / «Их сургууль үзэх».

   - 4 floating hero cards: «01 Профайл бөглө», «02 Эсээ байршуул», «03 Боломж ба зөвлөмж ав», «04 Ахицаа хянах».

   - Section «ХЭРХЭН АЖИЛЛАДАГ ВЭ» with a 3-step explanation.

   - A sample result card: «Жишээ үр дүн · Northfield University — 22–38% · reach».

   - Dark section «ЯАГААД ADMITPATH» with 4 outlined cards: «Албан ёсны статистик (Common Data Set)», «Нэг тоо биш, муж», «Тайлбартай зөвлөмж», «Хувийн өгөгдлөө өөрөө удирдана».

   - Footer.

   - Show the disclaimer «Магадлал нь таамаглал бөгөөд элсэлтийн баталгаа биш.» on the home page and on every result.

2. **Бүртгүүлэх / Нэвтрэх** (/auth): two cards side by side.

   - Register: «Нэр», «Имейл», «Нууц үг», «Нууц үг давтах», a checkbox «Хувийн өгөгдлийн бодлого болон магадлал нь таамаглал гэдгийг зөвшөөрч байна».

   - Login: «Имейл», «Нууц үг».

   - Mongolian validation errors, e.g. «Нууц үг 8-аас доошгүй тэмдэгттэй байна», «Имейл эсвэл нууц үг буруу байна».

3. **Профайл** (/profile): a 4-step progress bar: «Сургуулийн дүн», «Тест ба англи хэл», «Санхүү», «Шалгах».

   - Grade scale select: «100 онооны (анхдагч: ШУТИС)», «5 онооны», «Өөрийн хуваарь». The user enters subjects with score and credit.

   - Show live-converted GPA «Голч дүн (4.0): 3.58». Keep the original scores visible next to the converted value.

   - SAT/ACT optional, plus a toggle «Тест илгээхгүй (test-optional)».

   - TOEFL 0–120 / IELTS 0–9 / Duolingo 10–160, with range validation.

   - «Санхүүгийн тусламж хэрэгтэй юу?» toggle. Autosave label «Ноорог хадгалагдсан».

4. **Хичээлээс гадуурх үйл ажиллагаа** (/activities): a list of up to 10 items, which the user can drag to reorder.

   - Each item: «Нэр», «Төрөл», «Үүрэг», «Үргэлжилсэн жил», «Долоо хоногт цаг», «Түвшин» (Сургууль / Хот / Үндэсний / Олон улсын), and «Тайлбар» with a live counter «0/150».

   - Hint: «Нөлөө, үр дүнгээ тоогоор бичээрэй».

   - When the user tries to add an 11th item, show «Хамгийн ихдээ 10 хичээлээс гадуурх үйл ажиллагаа оруулна».

5. **Их сургуулиуд** (/universities):

   - Left filter panel: «Өмчийн хэлбэр», «Тестийн бодлого», «Санхүүгийн бодлого (need-blind / need-aware)», «Эцсийн хугацаа».

   - Grid of cards: name, state, «Элсэлтийн хувь», «SAT 25–75», deadline, a checkbox to select.

   - Sticky black button «Сонгосон сургуулиар үнэлэх (n)».

6. **Материал** (/materials): drag-and-drop upload zone for «Үндсэн эсээ», «Нэмэлт эсээ (Why us)» and «CV» (PDF, DOCX ≤5MB), or paste text.

   - Word counter compared to 650 for the main essay.

   - Uploaded list with type / word count / status.

   - Error «Зөвхөн PDF, DOCX файл (5MB хүртэл)».

   - Notice «Нэр, имейл, утасны дугаарыг үнэлгээнд илгээхээс өмнө хасна».

7. **Үнэлгээний үр дүн** (/result): first a 2-second loading state «Үнэлж байна…», then tabs for each selected university, then for each:

   - Big range «22–38%» with a level badge.

   - A horizontal gauge showing the range plus a marker for the school's overall admit rate.

   - Factor breakdown bars: «Сургуулийн дүн», «Тест ба англи хэл», «Хичээлээс гадуурх үйл ажиллагаа», «Эсээ», each labelled «Сайн / Дунд / Сайжруулах».

   - Essay criteria scores (1–5): «Бүтэц ба тодорхой байдал», «Тодорхой жишээ», «Өөрийн дуу хоолой», «Эргэцүүлэл ба өсөлт», «Хэлний чанар».

   - Financial aid note for need-aware schools: «Энэ сургууль need-aware тул тусламж хүсэх нь боломжид нөлөөлж болно».

   - Disclaimer.

   - If the profile or essay is missing, show an empty state «Дутуу материал: …» with links.

8. **Зөвлөмж** (/recommendations): two columns.

   - Left «what-if шинжилгээ»: e.g. «TOEFL 96 → 105: 25–41% (+3)», sorted by gain, each with a time estimate («2 сар»).

   - Right «Эсээний засварын санал»: a card per weak criterion with the quoted user sentence in gray italics, the problem, and a suggested direction.

   - Button «Хэрэгжүүлсэн» on each card, and a button «Шинэчилсэн материалаар дахин үнэлэх».

9. **Үнэлгээний түүх** (/history): a line chart (recharts, grayscale lines) of each university's range over evaluation dates.

   - Table: date, university, range, level, change since the previous evaluation.

   - Select two rows → «Харьцуулах».

   - Section «Бодит үр дүнгээ мэдээлэх»: «Элссэн / Татгалзсан / Хүлээлгийн жагсаалт».

10. **Бүртгэл ба хувийн өгөгдөл** (/account): edit name/email, delete materials or evaluations separately, and a red-outlined danger zone «Бүртгэлээ бүрмөсөн устгах» with a confirm dialog stating «Энэ үйлдлийг буцаах боломжгүй».

11. **Админ самбар** (/admin): range selector «7 хоног / Сар / Жил».

    - Stat cards: «Хэрэглэгч», «Шинэ бүртгэл», «Үнэлгээ», «LLM алдааны хувь», «Дундаж хариу (сек)».

    - Tier distribution chart.

    - «Түгээмэл сургуулиуд» list.

    - Note «Хэрэглэгчийн эсээ, профайлыг харах эрхгүй».

## MOCK DATA

6 FICTIONAL universities (do not use real university names): Northfield University (p0 4%, SAT 1500–1580), Lakeview State University (65%, 1000–1200), Harbor Institute of Technology (8%, 1480–1560), Pinecrest College (25%, 1300–1450), Redwood Valley University (45%, 1150–1350), Eastbrook University (15%, 1400–1520). Each has:

- GPA distribution buckets (3.75–4.0 / 3.5–3.74 / 3.25–3.49 / 3.0–3.24 / <3.0)

- importance levels for GPA, test, extracurricular activities and essay (3 = маш чухал, 2 = чухал, 1 = харгалзан үздэг, 0 = харгалзахгүй)

- test policy, aid policy (need-blind / need-aware), deadline

Use mock essay criterion scores as if they came from an LLM, labelled «Жишээ үнэлгээ».

## CALCULATION (implement exactly, in a separate file probability.ts)

- GPA conversion (default MUST scale): 96–100 A 4.0; 91–95 A- 3.7; 88–90 B+ 3.4; 84–87 B 3.0; 81–83 B- 2.7; 78–80 C+ 2.4; 74–77 C 2.0; 71–73 C- 1.7; 68–70 D+ 1.3; 64–67 D 1.0; 60–63 D- 0.7; 0–59 F 0. GPA = Σ(grade·credit)/Σcredit.

- S_acad = the user's GPA percentile inside the school's GPA distribution (linear inside the bucket). S_test = SAT position: 25th percentile = 0.25, 75th = 0.75, linear outside (clamped 0–1), averaged with the normalized English score. S_act = the average of a rule score (years, hours, role, level) and the mock LLM score. S_essay = the average criterion score / 5.

- Weights w_i = importance levels / their sum. S = Σ w_i·S_i.

- P = 1 / (1 + exp(−(ln(p0/(1−p0)) + γ·(S − S0)))) with S0 = 0.35, γ = 3.5. Range: Pmin = P(S−0.1), Pmax = P(S+0.1).

- Level: P < 35% → reach; 35–65% → target; > 65% → likely. IMPORTANT: if the range [Pmin, Pmax] crosses 35% or 65%, show BOTH levels, e.g. «target / likely».

- what-if: change one input (e.g. SAT +70, TOEFL +10, essay criteria +1), recompute P, show the new range and the gain.

## DONE CRITERIA

All 11 pages are reachable and responsive. Every visible string is Mongolian except the listed exceptions. The monochrome aesthetic is consistent everywhere. The result and what-if numbers come from probability.ts, not hard-coded values. The disclaimer appears on every result.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://mongolia-to-ivy-compass.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/350e81b6-8d59-47ed-82d7-be70c0dd417c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
