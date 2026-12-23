<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Code Size Rule (Every Prompt)

- **Strict 500-line limit per page and component file.** Never let any page (`src/app/**/page.tsx`, `*Page.tsx`, `*Portal.tsx`, `*View.tsx`, `*Module.tsx`, or any UI component in `src/components/**/*.tsx`) exceed **500 lines**.
- When creating or editing a file that would exceed 500 lines, split it into smaller, cohesive subcomponents, hooks, utilities, or data/type files so every resulting file stays at or below 500 lines.
- Before finishing any task that touches code, verify line counts of modified files (e.g. `wc -l <file>`) and refactor if any touched file exceeds 500 lines.
