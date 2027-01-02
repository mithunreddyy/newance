# Prompt to paste into any AI tool

Open this folder in the tool, then paste:

```
You are working on Newance, a studio website. Read AGENTS.md, PRODUCT.md and DESIGN.md in full first. Then read src/app/services/[slug]/ and src/app/page.tsx to see the standard to match.

Task: [what to build or change]
Files you may edit: [paths]
Done when: [what a visitor can see or do]

Before you write code, tell me in three lines what the visitor will do, what the odd case is, and which files you will touch. Then build it completely. Use only facts from the project. If a fact is missing, leave it out and list it at the end. Check your work the way AGENTS.md describes, and tell me honestly what you could not check.
```

If the tool can't open folders, paste `AGENTS.md`, `PRODUCT.md`, `DESIGN.md` and that folder's main component, logic.ts and logic.test.ts above the task.
