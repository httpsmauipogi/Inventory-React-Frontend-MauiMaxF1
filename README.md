# Inventory React Frontend (for Laravel inventory-management-system)

A React + TypeScript + Vite SPA for the inventory system. It runs standalone with mock data
(persisted in `localStorage`) and is wired to connect to the Laravel backend via `src/services/api.ts`.

## Laravel connection

The Laravel backend (`/home/maui/inventory-management-system`) is Blade-rendered and exposes only
AJAX search endpoints under `/ajax/*` — it does **not** have a full REST API for CRUD.

- Default (`VITE_USE_MOCK=true`): mock service, works offline, data in browser storage.
- To use Laravel: add REST API routes/controllers to Laravel, set `VITE_USE_MOCK=false` and
  `VITE_API_BASE_URL=http://127.0.0.1:8000` in `.env`, then implement the axios-backed service in
  `src/services/api.ts` (the `axiosClient` instance is already configured with `withCredentials`
  for Laravel session/Sanctum auth).

## Getting started

```sh
npm install
npm run dev        # http://localhost:5173
npm run build
npm run lint
npx tsc --noEmit   # typecheck
```

Demo login (mock): any email / password `password`.


Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
