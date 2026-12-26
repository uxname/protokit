# Working in protokit

This repository is the kit itself — the prototype (`prototype/`) and the agent skill
(`skill/`) — and LiteStack's prototype: it is a submodule of the LiteStack meta-repo.

- Building or changing a prototype follows [skill/SKILL.md](skill/SKILL.md).
- Inside LiteStack, or a product made from it, the prototype already exists: it is
  `prototype/` here. Work from this folder, and skip "Updating the kit" of the skill
  unless asked: this repository is where the kit comes from, and a product keeps its
  snapshot.
- The kit (`prototype/src/kit`, `src/ui`, `scripts/`, `tests/helpers.ts`,
  `tests/smoke.spec.ts`) is shared by every prototype made from this repository: a change
  there must keep working for a project in another language and with other screens.
- LiteStack's prototype alone does not prove a kit change: its `src/spec` is one set of
  values. Before pushing, copy the changed kit files into a prototype made from the kit
  with other values (another `LANG`, `OFFLINE_READS`, screens) and run its
  `npm run check` and `npm run test:e2e` too.
- The skill and the kit change together: a new kit feature is described in the skill in
  the same commit.
- Before a commit, all green: `lefthook.yml` runs `npm run check` in `prototype/`; before
  a push, `npm run test:e2e`.
- The product's name lives in `prototype/src/components/brand.ts` and `index.html` only:
  LiteStack's rename script rewrites it there.
