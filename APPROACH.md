# Assignment Approach

## Tooling

- **Agentic tool:** Claude Code via CLI
- **Workflow:** Each change is reviewed in the IDE before being committed. Claude proposes, human reviews and approves.

## Process

1. Read README and explored codebase before writing any code
2. Ran the project (client, server, Storybook) to see the baseline state
3. Created a dedicated `assignment` branch
4. Established ground rules: per-step review, README checkbox tracking, living documentation

## Implementation Order

Planned order based on dependencies and risk:

1. **Bugs first** (B1, B2) — small, isolated, build confidence
2. **Styling** (UI1, UI2, UI3) — still CSS-only, no logic
3. **F1** — trivial prop default fix
4. **F9** — Button component, needed by later features
5. **S1** — custom server endpoint, needed by F5
6. **F2** — load items (read-only API integration)
7. **F3** — add item (first write operation)
8. **F5** — toggle done (uses S1 endpoint)
9. **F4** — edit label
10. **F6** — delete item
11. **F7** — sort items
12. **F8** — count items in Footer
13. **Storybook** (SB1, SB2, SB3) — optional, last

## Key Decisions

- **Server migrated to TypeScript.** The assignment is a React / TypeScript one, and a JavaScript server next to a TypeScript client would be an inconsistency. The switch is cheap: Node 22 runs `.ts` files directly via type stripping, so there is no build step, and the server gets the same `pnpm check` tooling (typecheck, lint, format) as the client.
- **TanStack Query for server state.** Loading items (F2) and the four mutations (F3–F6) need loading/error handling and keeping the list in sync with the server after each change. TanStack Query provides this out of the box: queries cache and retry, mutations invalidate the item list. A hand-written `useEffect`/`useState` hook would re-implement the same logic for every operation. The client calls relative `/api/*` URLs, forwarded to json-server by a Vite dev proxy.

## Notes & Tradeoffs

- **Button content alignment is deferred to F9.** Icons inside the native `<button>` elements (`Header`, `ListItem`) are not centered. We deliberately don't patch each button while working on other tasks — F9 introduces a shared `Button` component that replaces all of them and centers its content in one place.
