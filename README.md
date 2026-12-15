# Building Services Studio

**Learn. Design. Validate. Improve.**

A web application for the course U21CEP18 Building Services, KPR Institute of Engineering and Technology. Students upload an AutoCAD drawing as DXF. Fixed rules check it, AI explains the issues, and faculty decides the final marks.

## Try it on your computer

You need [Node.js 22 or later](https://nodejs.org).

```bash
npm install
npm run db:seed      # demo data; prints the demo accounts and their password
npm run dev          # open http://localhost:3000
```

Nothing else is needed. Without `DATABASE_URL` the app keeps its data in `.data/` on your computer. The folder `samples/` has two demo drawings: version 1 has faults, version 2 is corrected.

## Put it online

GitHub stores the code. It does not run the app. You need a host and a database:

1. Create a PostgreSQL database, for example on Supabase or Neon. Copy its connection string. On Supabase choose the **session pooler** string.
2. On your computer, prepare the database and create your own account:
   ```bash
   DATABASE_URL="your connection string" npm run admin:create -- you@college.edu "Your Name"
   ```
   In Windows PowerShell set the value first: `$env:DATABASE_URL="your connection string"`.
3. In Vercel choose **Add New, Project** and import this repository.
4. Add the environment variables below in Vercel, then deploy.
5. Sign in as administrator, add faculty, create a class, and give students the class code.

| Variable | Needed | Meaning |
|---|---|---|
| `DATABASE_URL` | Yes, online | PostgreSQL connection string |
| `ANTHROPIC_API_KEY` | No | Turns on AI evaluation. Without it the rule checks still run and the page says "AI unavailable" |
| `AI_MODEL` | No | Model name. Default `claude-sonnet-5-5` |
| `MAX_UPLOAD_MB` | No | Size of one submission. Default 4, because Vercel limits a request to 4.5 MB |

After an update that adds a file in `migrations/`, run `npm run db:migrate` with the same `DATABASE_URL`.

## Before real students use it

- **Verify the design values.** Open *Rules and codes*. All 18 values are common teaching values. Issues that rest on them stay "potential" until faculty verifies each one.
- **Check the syllabus.** Unit topics and CO wording come from a brief written for U19CEP16, while the course code is set to U21CEP18. Compare them with the U21CEP18 syllabus.
- Set the CO attainment threshold. The app does not assume one.
- Try it with real student drawings, and add your block names to the symbol library.

## How drawings must be prepared

| Layer name contains | Read as |
|---|---|
| `ROOM` | Closed polyline for each room |
| `TEXT` | Room names, placed inside the room |
| `WINDOW` | Window lines or blocks |
| `WALL`, `DOOR` | Architecture |
| `E-`, `P-`, `M-`, `F-`, `WIRING`, `LEGEND` and similar | Services |

If a drawing has no `ROOM` outlines, rooms are found from the walls, columns, doors and windows around each room label. Room labels may carry a code and a size, such as `G001 (35'0''x34'0'')`. These areas are approximate, and two rooms joined by an opening are read as one space.

A typed fixture schedule on a `LEGEND` or `SCHEDULE` layer is read and compared with the symbols drawn in each room. Sample symbols inside the legend are not counted.

Symbols are recognised by **block name** (for example `LIGHT`, `SWITCH`, `DB`) or by a short label on a service layer.

## What works now

| Area | Status |
|---|---|
| Sign-in, student registration by class code, roles, one-time reset links, lockout after 8 wrong passwords | Working |
| Five units, faculty resources, quizzes | Working |
| Assignments with CO mapping, rubric, base drawing, due date, calculation tasks | Working |
| Upload with type, content and size checks; every version kept | Working |
| DXF reading, preview, layers, zoom, issue highlighting | Working |
| Rooms found from walls, door and window counts, schedule comparison, fittings on wall lines | Working |
| Rule checks for Units 1 to 5 | Working. Unit 2 is the most complete |
| Seven calculation tasks | Working |
| AI notes, AI observations, AI-proposed marks for two criteria | Built and tested with a stand-in AI server. Not yet tested with a live key |
| Version comparison, faculty review, approval, publishing | Working |
| PDF feedback report and final scorecard | Working. Latin letters only |
| Class analytics, CO attainment, CSV export, audit trail | Working |

### Not built yet

- DWG reading. Students must save as DXF.
- Reading the contents of PDF, image, Word or Excel files. Faculty reads them.
- Malware scanning. Files are checked for type and content signature only.
- Acoustics, lift planning, travel distance, daylight and energy simulation checks.
- Circuit connectivity, and any certification of safety or code compliance.
- Email. Reset links are copied and sent by faculty.
- More than one course, native Excel export, and automatic data retention.

## How marks are decided

1. Rules propose marks only for what they measure: symbols, drawing quality, quantities, calculations and resolved issues.
2. AI may propose marks for conceptual understanding and code awareness, with evidence.
3. Faculty enters every final mark. A change from the proposed mark needs a reason, which is saved in the audit trail.
4. Students see final marks only after faculty publishes them.

CO attainment: for each student, marks won on the criteria mapped to a CO are divided by the marks available. Attainment is the percentage of students at or above the threshold. Only published marks count.

## Privacy and security

- Files are stored in the database and served only after an access check. There are no public file links.
- The AI receives extracted drawing evidence, the brief, and the student's design explanation. It does not receive the student's name, register number, email or files. Ask students not to write personal details in the explanation.
- AI output must match a fixed format. Any claim without evidence, any unverified code reference and any claim of compliance is removed.
- Passwords are hashed with scrypt. Row-level security is on for every table with no public policy, so a hosted database's public API cannot read them. The app enforces access on the server (`lib/access.ts`).

Backup: `pg_dump "$DATABASE_URL" > backup.sql`. Restore into an empty database: `psql "$DATABASE_URL" < backup.sql`. Deleting a class in the database also deletes its assignments, submissions and files.

## Tests

```bash
npm test             # engine, scoring, access and workflow tests
npm run typecheck
npm run build && npm run e2e   # full browser run, needs Google Chrome
```

`npm run test-page` builds `test-output/test-page.html`, a single-page version with the same engine and no server. It is for trying the workflow, not for class use: nothing is saved.

`npm run studio-page` builds `test-output/studio-page.html`, a one-page application with all 13 sections, 3D services, unit activities, AutoCAD helper commands and quantity take-off. It shares the engine in `lib/`. Its class data is invented sample data and nothing is saved after a reload.

## Code map

`lib/cad` reads drawings; add another format by implementing `CadAdapter`. `lib/engine` holds rules, calculations and scoring. `lib/ai.ts` holds the AI provider and its safety filter. `lib/pipeline.ts` joins them. `app` has the pages and server actions. `migrations` has the database.

Two choices differ from the original brief. Styles are plain CSS instead of Tailwind, and login and file storage use the same PostgreSQL database instead of Supabase Auth and Storage. This keeps setup to one connection string.

## Licence

Copyright S. Vinoth. All rights reserved until the owner chooses a licence. Main third-party packages: Next.js, React, dxf-parser, pdf-lib, zod, pg (MIT); PGlite (Apache-2.0 / PostgreSQL); Inter and Space Grotesk fonts (OFL).
