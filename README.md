# Damra dashboard

The admin dashboard of Damra: React 19, Vite, Tailwind 4, TanStack Router and
Query. It talks to the API in `damra-app-api`.

## Set up

You need Node 22 and a running API.

```bash
npm install
cp .env.example .env     # point VITE_API_TARGET at your API
npm run dev              # http://localhost:5173
```

## Commands

| Command                   | What it does                                                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `npm run dev`             | Dashboard with live reload                                                                                               |
| `npm run storybook`       | Design system docs, on http://localhost:6006                                                                             |
| `npm run typecheck`       | Types                                                                                                                    |
| `npm run lint`            | ESLint                                                                                                                   |
| `npm test`                | Unit tests                                                                                                               |
| `npm run test:stories`    | Behaviour and accessibility of every component, in a real browser. The first time, run `npx playwright install chromium` |
| `npm run build`           | Production build in `dist`                                                                                               |
| `npm run build-storybook` | Docs as a static site in `storybook-static`                                                                              |
| `npm run format`          | Prettier                                                                                                                 |

To test the dark theme, set `STORYBOOK_THEME=dark` for `test:stories`.

## Where things are

```
src/
  routes/          One file per page. Each feature keeps its own
                   _components, _hooks, _services and _types.
  components/ui/   Design system components
    shared/        Larger ones: DataTable, FormDialog, StatCard…
  docs/            Design system pages and example screens
  api/             API client and error handling
  lib/, hooks/     Helpers
  styles/          Design tokens
```

`src/routeTree.gen.ts` is generated. Commit it when you add or move a route, but
don't edit it.

## Building a screen

Start Storybook and open **Patterns**: list, detail, form, settings and dashboard
screens with code to copy. The rules on colour, spacing, borders and wording are
under **Foundations**.

## If something doesn't work

**"Vitest failed to find the current suite" on Windows.** The terminal opened the
folder with a lowercase drive letter (`c:\`). Open it again as `C:\`.
