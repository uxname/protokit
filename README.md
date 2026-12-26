# protokit

**Product prototypes that look and work like the real thing — on a simulated server.**

protokit is a starter kit for clickable prototypes built by an AI agent (or by hand) from a
description of the product. There is no backend: GraphQL requests run in the browser
against a schema and resolvers you write as plain functions. Yet the prototype behaves like
a service — it starts at sign-in, sends codes by "email", lets time pass, goes offline, and
two browser tabs can be two different people talking to each other.

- **A product, not a mockup.** Every state is reached by acting — a wrong password, an
  expired deadline, a lost connection — never by flipping a switch on the screen.
- **A standard panel**, the same in every prototype, folded into a tab on the screen's
  edge; the tab and the open panel are dragged out of the way and stay where they were put:
  - **People** — whose eyes this tab sees through (a fake token per tab, one shared world);
  - **Inbox** — letters and texts the system sent, codes, buttons for outside actions;
  - **World** — move time forward, cut the network, trigger events, switch the theme, reset.
- **Design held to a bar**: shadcn/ui, light and dark themes, phone and desktop, every
  loading, empty, error and offline state — and screenshots of every path for review.
- **Static output.** `npm run build` gives a folder you can put on any static host and
  send to a client.

## Where it runs

protokit is the prototype of [LiteStack](https://github.com/uxname/LiteStack), a
submodule of its meta-repo; the prototype is `prototype/` here. You need Node.js 26.15.1+:

```bash
git clone --recurse-submodules https://github.com/uxname/LiteStack
cd LiteStack/protokit/prototype && npm install && npm run dev
```

To look at it without Node, from `LiteStack/protokit`:
`docker compose up -d --build`, then http://localhost:3100 (`PROTOTYPE_PORT` changes
the port). The image serves a static build. It answers on this computer only; to open it
on a phone in the same network, run `PROTOTYPE_HOST=0.0.0.0 docker compose up -d --build`
and visit `http://<this computer's IP>:3100`.

It starts as the smallest prototype that runs: the home page and the sign-in page.
Sign in as `ada@example.com` / `analytical-engine`, or pick Ada in the panel's
**People**. A product made from LiteStack grows its own screens from here; when the
prototype no longer pays for itself, the product removes the submodule and goes on
without it.

## With an AI agent

The repository carries a skill — instructions an agent follows to build and maintain a
prototype from your description of the product: [`skill/SKILL.md`](skill/SKILL.md).

Claude Code:

```bash
npx -y degit uxname/protokit/skill ~/.claude/skills/protokit
```

Other agents: point them at `skill/SKILL.md`. Then describe the product — screens,
actions, rules — and ask: "make a prototype".

## Your own prototype by hand

```bash
npx -y degit uxname/protokit/prototype prototype
cd prototype && npm install
```

Then follow [`skill/references/setup.md`](skill/references/setup.md): replace the
starting screens, describe your server in `src/spec` and `schema.graphql`, write screens in `src/screens`,
paths in `tests/journeys.spec.ts`. The screen rules are in
[`prototype/DESIGN.md`](prototype/DESIGN.md).

## How it is built

```
skill/                  the agent skill: SKILL.md and references
prototype/
  src/kit/              the kit: panel, world, sessions, clock, simulated server — never edited
  src/spec/             your server: data model, seed world, rules, resolvers, events
  src/screens/          your screens; src/components/ — your app frame
  src/ui/               shadcn/ui primitives
  tests/                smoke.spec.ts (the kit) and journeys.spec.ts (your paths)
```

Vite, React 19, TanStack Router, Tailwind CSS 4, shadcn/ui, urql + graphql-js, Zustand,
Biome, Playwright.

## Checks

`lefthook.yml` runs them on every commit and push of this repository:

```bash
cd prototype
npm run check        # GraphQL types, routes, Biome, TypeScript
npm run test:e2e     # the panel, the paths, the screenshots
```

Both also scan for secrets with gitleaks when it is installed.

## Credits

protokit grew out of [LiteFront](https://github.com/uxname/litefront) — its design system
and component set — cut down to what a prototype needs.

## License

MIT
