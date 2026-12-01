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

<!-- Decisions will be added here as we make them -->

## Notes & Tradeoffs

<!-- Notes will be added here as we go -->
