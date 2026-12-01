# Assignment Approach

## Time Spent

cca 2.5 hours

## Tooling & Workflow

- **Agentic tool:** Claude Code (CLI).
- **Human in the loop:** Claude proposes every change; the human reviews the diff in the IDE and approves it. Every commit message is approved before committing — nothing is committed without approval.
- **Persistent rules:** ground rules (review flow, commit conventions, the README restrictions) are stored in Claude Code's project memory, so they carry over between sessions.
- **Commits:** atomic; task commits are prefixed with the task id (`B1: …`), other fixes found along the way get their own conventional commit (`fix(client): …`), so task commits stay scoped to what the task asks for.

## Verification

- **`pnpm check` on every commit.** Run from the repo root, it type-checks, lints (ESLint) and format-checks (Prettier) both the client and the server. After every history rewrite it was re-run on each commit.
- **Real browser checks.** UI changes were verified in headless Chrome: screenshots for visual changes, and a small throwaway DevTools-protocol script that clicks, types and presses keys, then asserts on the DOM and on the server data.
- **Failure paths on purpose.** Error handling was tested by stopping the API or by overriding `fetch` in the page to return delayed HTTP 500s, e.g. to watch an optimistic change appear and then roll back.
- **Edge cases tested explicitly**, e.g. whitespace-only labels, Escape, a triple click on one checkbox (server must end in the same state as the UI), toggling an item that is still being saved, delete + undo + timeout, and non-numeric or hex ids on the S1 endpoint.
- **Test data hygiene.** Tests use throwaway items created through the API or fake/failed writes, so `server/db.json` keeps its seed data.

There are no automated unit or end-to-end tests in the repo; the checks above were run during development.

## Process

1. Read the README, explored the codebase and ran the client, server and Storybook to see the baseline.
2. Planned the order of tasks (below) and the ground rules.
3. **Tooling first.** `pnpm lint` couldn't run (ESLint 9 ignores the legacy `.eslintrc.cjs`) and Storybook was broken (`@storybook/addon-actions` no longer exists in Storybook 9). The history was rewritten so the ESLint flat-config migration is the first commit — deliberately leaving the checks failing, as its message notes — followed by one commit fixing all existing errors. Every later commit passes `pnpm check`.
4. Bugs and styling (B1–UI3), F1 and the `Button` component (F9, SB2), fixing further visual issues as separate commits.
5. Server migrated to TypeScript with the same checks as the client; S1 endpoint.
6. Data layer with TanStack Query; F2–F8.
7. **Course correction.** At F5 it turned out that several provided components' props had been changed (adding optional props, widening a callback type) — against the README restriction; Claude had also not read `client/README.md`, which the README points to. The history was rewritten again so that no commit changes them, and the design changed accordingly (see _Key Decisions_). Since then, each history rewrite also compared the provided components' props against `main` on every commit (a manual script, not part of `pnpm check`).
8. Undo for delete was added later and folded into the F6 commit.
9. Optional stories (SB1, SB3).

### Implementation Order

Planned by dependencies and risk; the actual order followed it, with tooling and the server migration added:

1. **Tooling** (added) — make lint, type check, format check and Storybook work
2. **Bugs** (B1, B2) — small, isolated
3. **Styling** (UI1, UI2, UI3) — CSS only
4. **F1** — Footer defaults
5. **F9** — Button component, used by later features
6. **Server** (added) — TypeScript and checks
7. **S1** — custom endpoint, needed by F5
8. **F2** — load items
9. **F3** — add item, first write operation
10. **F5** — toggle done, uses S1
11. **F4** — edit label
12. **F6** — delete item, with undo
13. **F7** — sort items
14. **F8** — count items
15. **Storybook** (SB1, SB2, SB3)

## Where the Human Steered

How the work was directed, in concrete decisions:

- **Commit discipline:** required approval of every commit message; asked for side fixes to be split out of task commits (e.g. B1 touched only `List`, ListItem spacing became its own commit).
- **Tooling first:** asked for the tooling fix to be the first commit with the broken state noted, and for every later commit to pass the checks — leading to the first history rewrite.
- **Server in TypeScript:** decided after asking whether the new tooling would cover it and whether TypeScript makes sense for the assignment.
- **Catching the props restriction:** asked whether we're allowed to change component APIs, which revealed the violations; chose to rewrite history rather than fix forward, and chose optimistic adding as the replacement design.
- **Security check:** asked what happens if code is sent instead of an id to the S1 endpoint, which tightened id validation to plain digits.
- **UX decisions:** idempotent S1 with 200 for already done items, optimistic toggling, centered loading/error states, an Escape shortcut, undo for delete, removing a redundant story.

## Key Decisions

- **Server migrated to TypeScript.** The assignment is a React / TypeScript one, and a JavaScript server next to a TypeScript client would be an inconsistency. The switch is cheap: Node 22 runs `.ts` files directly via type stripping, so there is no build step, and the server gets the same `pnpm check` tooling (typecheck, lint, format) as the client.
- **TanStack Query for server state.** Loading items (F2) and the four mutations (F3–F6) need loading/error handling and keeping the list in sync with the server after each change. TanStack Query provides this out of the box: queries cache and retry, mutations invalidate the item list. A hand-written `useEffect`/`useState` hook would re-implement the same logic for every operation. The client calls relative `/api/*` URLs, forwarded to json-server by a Vite dev proxy.
- **Provided components keep their props; state lives in containers.** The assignment forbids changing the props of the provided components and treats them as purely visual. Internal markup, styles and UI-only state may change (e.g. Header toggles its own add form, Form trims its value and closes on Escape), but anything about data or saving lives in our containers (`App`, `TodoList`, `useUndoableDelete`) and the TanStack Query cache. For example, the Header can't wait for a save because `onItemAdd` returns `void`, so adding is optimistic (see below) instead of keeping the form open until the server responds.
- **Optimistic item changes (F3–F6).** Adding, toggling, renaming and deleting update the cached list right away instead of waiting for the server round trip and refetch. If a request fails, only the affected item is rolled back (an added item is removed, a toggle or rename is reverted, a deleted item is put back at its position) and an error names the item, so the change doesn't silently disappear and a typed label isn't lost. All item writes share one mutation scope, so they reach the server in the order the user made them — rapid toggles can't arrive out of order, without disabling the checkbox (which would need a new `ListItem` prop). An item that is still being added can't be changed until it has its server id.
- **Undo for delete via delayed deletion (F6).** A deleted item is hidden and the `DELETE` request is sent only after a 5-second undo window, so undo needs no request and the item keeps its id and creation date. The alternative, deleting immediately and re-creating on undo, would lose `createdAt` (the server sets it on every `POST`) and change the sort order.
- **S1 endpoint is idempotent.** `POST /items/:id/done` keeps the original `finishedAt` when an item is already done and returns 200, so retries or double clicks don't overwrite the real completion time. Ids must be plain digits (400 otherwise), unknown ids return 404.

## Notes & Tradeoffs

- **README says `done`, the data uses `isDone`.** S1 sets `isDone`, as a separate `done` field would drift out of sync with the rest of the app.
- **Button content alignment was deferred to F9.** Rather than patching each native `<button>`, icon centering was left to the shared `Button` component (F9), which fixed it everywhere at once.
- **Bugs found beyond the listed ones** were fixed in their own commits: ListItem spacing, Container overflow with long lists, Checkbox shrinking next to long labels, Footer counters running together, Form spacing, the edit button calling `onItemDelete`, the wrong `isDone`/`checked` prop in a story, and the missing accessible names of icon buttons, the form input and the item checkbox.
- **A delete in its undo window is not sent if the page is closed.** Acceptable for this app; it could be flushed on `pagehide` with a `keepalive` request.
- **No confirmation for delete** — undo covers accidental deletes instead.
- **The forced-hover ListItem story** (SB3) applies `:hover` to every element in the story, so the checkbox and buttons also show their hover tint. Targeting only the row would need a selector for a hashed CSS-module class.
- **json-server allows any origin (CORS `*`).** Fine for a local mock server; the client goes through the Vite proxy anyway.
