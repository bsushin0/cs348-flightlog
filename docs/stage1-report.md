# AeroLog: Stage 1 Report

Stage 1 was the starting point. The goal was to pick a project idea, set up the tools, and get a working "hello world" page running. There is no database yet at this stage.

## The idea

AeroLog is a flight log for three kinds of people: pilots who log flights they flew, frequent flyers who log flights they were a passenger on, and plane spotters who log aircraft they saw from the ground. One flight is one entry, and the role says how I was involved. Later stages add the database, the forms and the report, but the idea stayed the same.

## What I added in Stage 1

Everything came from the Next.js starter (`create-next-app`) plus one custom page. The first commit has 17 files.

| File | What it is |
|---|---|
| `package.json`, `package-lock.json` | Dependencies and the scripts `dev`, `build`, `start` and `lint` |
| `tsconfig.json` | TypeScript settings, including the `@/` shortcut for `src/` |
| `next.config.ts` | Next.js config (empty for now) |
| `postcss.config.mjs` | Hooks Tailwind into the build |
| `eslint.config.mjs` | Lint rules |
| `.gitignore` | Keeps `node_modules`, `.next` and `.env` files out of git |
| `src/app/layout.tsx` | The outer page shell: fonts, page title, `<html>` and `<body>` |
| `src/app/globals.css` | Tailwind import and the light and dark colors |
| `src/app/page.tsx` | The AeroLog home page |
| `src/app/favicon.ico`, `public/*.svg` | Icons and images from the starter |
| `README.md` | The default starter README |

## The stack

- Next.js 16 with the App Router, so each folder under `src/app` is a page.
- React 19 for the components.
- TypeScript, so the code has types and mistakes show up before the app runs.
- Tailwind CSS 4 for styling with classes instead of separate CSS files.
- Node 22 to run it. I ran into a native build problem with Tailwind on Node 25, so I stayed on 22.

## How it works

When I run `npm run dev`, Next.js starts a local server on port 3000. A request for `/` is matched to `src/app/page.tsx`. `layout.tsx` wraps every page, so the fonts and the page shell are defined once.

The home page has the project name, a short description, and three cards: log every flight, track the aircraft you've seen, and see your flying life in numbers. The cards are an array of objects that the page loops over with `map`, so adding a card means adding one object. The page is a server component. It renders to HTML on the server and sends no JavaScript of its own to the browser.

## What Stage 1 did not have

No database, no forms, no data, and no deployment. The page text described features that did not exist yet. Stage 2 built them.
