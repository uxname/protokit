---
name: protokit
description: >
  Builds and maintains a product prototype with protokit (github.com/uxname/protokit)
  from a plain description of the product (screens, actions, rules): it looks and works
  like the finished product, but the server is simulated in the browser. It starts at
  sign-in, states come from people's actions and world events, every tab sees through
  one person's eyes, and a standard panel holds everything that is not the product. Use
  on "make a prototype", "prototype from this description", "show the system through
  the user's eyes", "change the prototype", «сделай прототип», «прототип по описанию»,
  «обнови прототип».
---

# Prototype on protokit

A prototype is a **product**, not a mockup: a person opens it, sees sign-in, signs in,
works, and the system answers like a real one. There is no server: GraphQL requests
run in the browser against `prototype/schema.graphql`. Everything that is not the
product lives in the **panel** — a narrow tab on the screen's edge; the tester drags
the tab and the open panel off whatever they cover (or moves the focused one with the
arrow keys; Escape closes the panel), and they stay there after a reload. The product itself holds no service word.

Words this skill thinks in:

- **World** — everything off screen: the server's data (seeded people with history),
  email and texts, time, network. One world for all tabs (`localStorage`); a change in
  one tab shows in the others. In a product without a server the world is the
  browser's own storage (see the rules).
- **Tab-person** — each tab has its own fake token. The server knows the person by the
  `Authorization` header, as a real one does. The token comes from sign-in or from the
  panel («People»). A product without sign-in has nobody to list: `people()` returns
  `[]`, the panel shows no «People», and every tab is the device's owner.
- **Path** — a sequence of a person's actions: from the first screen without an
  account to the goal. Every state is reached by a path: an action or a world event.
  Nothing is switched by force.
- **Panel** — the kit's, the same in every project, never edited: «People», «Inbox»
  (letters with codes, buttons for outside actions), «World» (time, network, events,
  theme, reset). A project configures it only through `src/spec`.
- **Rule** — a number, condition, text or type of the product, written once in
  `src/spec`; screens take it from there.

`<skill>` below is this skill's folder.

## Every run

1. **The description.** The input is the person's plain text: screens, actions, rules.
   Read all of it. A gap you cannot fill by common sense is a question to the person.
2. **The prototype exists, its kit is current.** No `prototype/` — set it up by
   [references/setup.md](references/setup.md). An existing one — compare its kit with
   the latest protokit and update it by "Updating the kit" there. Done when
   `npm run check` in `prototype/` exits 0.
3. **The task.** A new prototype — paths and world first, screens after, by
   [references/design.md](references/design.md). An edit — in the rule first, then on
   the screens.
4. **Checks.** All green, the output of each one read:
   - `npm run check` (prototype/);
   - `npm run test:e2e` (prototype/) — the kit's panel checks and the paths in
     `tests/journeys.spec.ts`;
   - **the quality bar** below, with the critic at 0 blockers;
   - walk the panel yourself on `npm run dev`, in a browser or with a short Playwright
     script in a temporary folder outside `prototype/`: «People» in two tabs, a letter
     with a code, moving time, the network — whichever of them the product has.
5. **Commit** only when asked.

## Rules of the prototype

- **A product without service.** No word "prototype", no password hints, no service
  pages in the product's navigation. Passwords are in «People», codes in «Inbox»,
  everything technical in the panel.
- **The path starts without an account.** `/` without a token leads to the stranger's
  first screen: sign-in, invitation, landing. Protected screens are wrapped in a
  sign-in check. A product without sign-in (the description has no accounts) opens
  straight on its first screen; the header has no person's menu, the seed may be empty
  (a first open that shows 0 is the product's first screen).
- **A product without a server** (the description keeps the data on the device: no
  accounts, no sync) has no simulated server: delete `schema.graphql`, `src/graphql/`,
  `src/spec/resolvers.ts` and `OFFLINE_READS` — the kit needs none of them. Screens read
  the world with `useWorld((s) => s.db)` and write it with
  `useWorld((s) => s.update)(rule)`, a rule from `src/spec`: that is the browser's
  storage, it outlives a reload, and the network switch does not touch it, as on a real
  device. Not a bypass of the server — there is none to bypass.
- **A state is a consequence.** Login errors come from a wrong password, a deadline
  passes by moving time, "offline" is the switch in «World», a letter comes from the
  server. What a person cannot do in the interface (confirm an email, approve a
  request, an operator's action) is a world event `EVENTS`: a button in «World» or in
  a letter.
- **Time, network, mail come from the world.** Time — `now()` in rules and resolvers,
  `useNow()` on screens, never `Date.now()`: everything the product shows or decides by
  time follows the panel's clock (a countdown included). Pure UI timing — a throttle,
  an animation — uses `performance.now()`. Network — `useWorld((s) => s.online)`,
  not `navigator.onLine`. Mail — `ctx.send(...)` in a resolver or an event.
- **A rule lives once.** Screens take numbers and texts from `src/spec`, never typed
  twice.
- **The kit stays the kit.** `src/kit`, `src/ui`, `scripts/`, `tests/helpers.ts` and
  `tests/smoke.spec.ts` are not edited in a project. A kit bug is fixed in protokit
  (an issue or a pull request at github.com/uxname/protokit); a local workaround is
  named in the report.

## Quality bar

The bar: **someone who does not know it is a prototype takes it for a finished
product.** Visual quality is half of the prototype's value, not a finish.

- Rules: `prototype/DESIGN.md` — tokens, controls, layout, every state, accessibility,
  copy. Read it before the first screen.
- Screenshots: every meaningful step of a path calls `shot(page, "<nn>-<screen>")` —
  390×844 and 1280×800, light and dark. At least: the first screen, every screen of
  the main tasks, every error and empty state on the paths; when the product asks a
  server, also one loading state and offline.
- State table: `tests/states.md` maps every list and server request of every screen to
  the shot of each of its states, or says why a state is unreachable. Loading, error
  and offline belong to a request to the server only: what a screen reads from the
  browser's storage has none of them — `—` in those cells, no reason needed.
- **Critic.** Visual readiness is accepted by someone who did not build it: a separate
  agent by [references/design.md](references/design.md). Done at 0 blockers. A small
  visual edit also goes through screenshots. Which of its remarks are questions to the
  person and which are fixed in the prototype — "The critic's remarks" there.

## Talking to the user

- Questions only through the question tool, one decision per question, the
  recommended option first. Not a list of questions in the text.
- Answer in the user's language, plainly.
- Commit only when asked (or when the project's routine says so).

## Report

Short and plain:

- what changed in the prototype;
- what the description lacked and what was decided instead, and why;
- the checks with numbers: paths N, screenshots N, critic blockers 0;
- how to look: `npm run dev` in `prototype/`, whom to sign in as (from «People»;
  nobody in a product without sign-in) and which path to walk.

The starting prototype in `prototype/` of the protokit repository is the smallest one
that runs — a home page, a sign-in page and a profile with a photo. The patterns of a larger one — sign-up with
a code from the email, two people writing in two tabs, time, network, a world event — are
in the protokit history: the "Family chat" demo, last in commit `c3d7c9a`.
