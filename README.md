# React Microfrontend Demo

A React + TypeScript + Vite microfrontend architecture using **Module Federation** (`@originjs/vite-plugin-federation`). It consists of a `host` container application that dynamically loads two independent remote microfrontends (`products` and `cart`) at runtime.

---

## Architecture

```text
microfrontend-demo/
├── host/        # Host app (port 5000) — consumes remote microfrontends
├── products/    # Remote app (port 5001) — exposes ./Products
└── cart/        # Remote app (port 5002) — exposes ./Cart
```

| App | Role | Port | Entry / Exposed Module |
| --- | --- | --- | --- |
| `host` | Host (Container) | `5000` | Consumes `products/Products` and `cart/Cart` via `React.lazy` + `Suspense` |
| `products` | Remote | `5001` | Exposes `./Products` (`./src/Products.tsx`) at `http://localhost:5001/assets/remoteEntry.js` |
| `cart` | Remote | `5002` | Exposes `./Cart` (`./src/Cart.tsx`) at `http://localhost:5002/assets/remoteEntry.js` |

---

## Tools & Libraries

Each application (`host`, `products`, `cart`) is an independent Vite package with the following tools and libraries:

### Runtime & Microfrontend
- **React** (`react` `^19.3.1`, `react-dom` `^19.3.1`) — UI library (shared across host and remotes)
- **Vite Plugin Federation** (`@originjs/vite-plugin-federation` `^1.4.1`) — ESM-based Module Federation for Vite

### Build & Bundling
- **Vite** (`vite` `^8.4.0`) — Dev server, bundler (Rolldown), and preview server
- **Vite React Plugin** (`@vitejs/plugin-react` `^6.3.0`) — React Fast Refresh and JSX transform

### Language & Type Checking
- **TypeScript** (`typescript` `~6.0.3`) — Static type checking (`tsc -b`)
- **Type Definitions:** `@types/react` (`^19.3.0`), `@types/react-dom` (`^19.3.0`), `@types/node` (`^26.6.6`)

### Linting
- **ESLint** (`eslint` `^10.15.0`)
- **ESLint Plugins & Configs:** `@eslint/js` (`^10.0.1`), `typescript-eslint` (`^8.73.0`), `eslint-plugin-react-hooks` (`^7.1.1`), `eslint-plugin-react-refresh` (`^0.5.8`), `globals` (`^17.14.0`)

### Prerequisites
- **Node.js** (verified with `v24.22.3`)
- **npm** (verified with `11.19.1`)

---

## Project Structure

- **`host/`**
  - `host/vite.config.ts` — Configures `remotes` (`products`, `cart`), `shared: ["react", "react-dom"]`, `server` and `preview` on port `5000`, and `build.target: "esnext"`
  - `host/src/App.tsx` — Lazily imports `products/Products` and `cart/Cart` inside `<Suspense>` boundaries
  - `host/src/remotes.d.ts` — TypeScript module declarations for `"products/Products"` and `"cart/Cart"`
  - `host/index.html` — Page title (`host`) and root mount point
- **`products/`**
  - `products/vite.config.ts` — Exposes `./Products` -> `./src/Products.tsx` as `remoteEntry.js`, shares `react` and `react-dom` (`requiredVersion: "^19.0.0"`), runs on port `5001`
  - `products/src/Products.tsx` — Exposed product catalog component
- **`cart/`**
  - `cart/vite.config.ts` — Exposes `./Cart` -> `./src/Cart.tsx` as `remoteEntry.js`, shares `react` and `react-dom`, runs on port `5002`
  - `cart/src/Cart.tsx` — Exposed shopping cart component

---

## Setup & Installation

Install dependencies in all three applications from the repository root:

```bash
npm --prefix products install
npm --prefix cart install
npm --prefix host install
```

---

## Running the Applications

> **Important:** With `@originjs/vite-plugin-federation`, remote applications (`products` and `cart`) only emit `dist/assets/remoteEntry.js` during `vite build`, not in `vite dev`. You must **build and run `preview`** for remotes before starting `host`.

### 1. Build the Remote Apps

```bash
npm --prefix products run build
npm --prefix cart run build
```

### 2. Start All Three Servers

Open three separate terminals (from the repository root):

**Terminal 1 — Products Remote (`http://localhost:5001`)**
```bash
npm --prefix products run preview
```

**Terminal 2 — Cart Remote (`http://localhost:5002`)**
```bash
npm --prefix cart run preview
```

**Terminal 3 — Host App (`http://localhost:5000`)**
```bash
npm --prefix host run dev
```

*(Alternatively, to run `host` as a production build instead of dev mode:)*
```bash
npm --prefix host run build && npm --prefix host run preview
```

Open **[http://localhost:5000/](http://localhost:5000/)** in your browser to view the combined application (`My E-commerce Application`, `Products Microfrontend`, and `Cart Microfrontend`).

---

## Available Commands

Each app (`host`, `products`, `cart`) defines the same npm scripts in its `package.json`:

| Command | Description |
| --- | --- |
| `npm --prefix <app> run dev` | Starts Vite dev server (`host`: `5000`, `products`: `5001`, `cart`: `5002`) |
| `npm --prefix <app> run build` | Type-checks (`tsc -b`) and builds production bundle into `<app>/dist` |
| `npm --prefix <app> run preview` | Serves `<app>/dist` locally (required for remotes to serve `/assets/remoteEntry.js`) |
| `npm --prefix <app> run lint` | Runs ESLint (`eslint .`) across TypeScript/TSX files |

Replace `<app>` with `host`, `products`, or `cart`.

To run build and lint across all apps at once:

```bash
npm --prefix products run build && npm --prefix cart run build && npm --prefix host run build
npm --prefix products run lint && npm --prefix cart run lint && npm --prefix host run lint
```

---

## Microfrontend Configuration Notes

1. **ESM Target (`build.target: "esnext"`):** Required by `@originjs/vite-plugin-federation` for top-level `await` and native ES module federation chunks.
2. **Vite 8 Minification on Remotes (`build.minify: false`):** Both `products/vite.config.ts` and `cart/vite.config.ts` set `build.minify: false`. Vite 8's default Oxc minifier converts `'__v__css__...'` strings into template literals (`` `__v__css__...` ``), which prevents `@originjs/vite-plugin-federation` (`1.4.1`) from replacing the CSS placeholder with `[]` inside `remoteEntry.js`.
3. **Shared Dependencies:** `@originjs/vite-plugin-federation` supports `requiredVersion`, `version`, `import`, `shareScope`, `generate`, and `modulePreload` in `SharedConfig` (it does **not** use Webpack's `singleton` flag).
4. **Strict Ports:** All three apps use `strictPort: true` (`5000` for `host`, `5001` for `products`, `5002` for `cart`) so URLs in `host/vite.config.ts` remain deterministic.
5. **TypeScript Remote Types:** Add module declarations for any new remote imports in `host/src/remotes.d.ts` so `tsc -b` resolves federated module paths.

---

## Adding a New Remote Microfrontend

1. Scaffold a new Vite React TypeScript app (e.g., `orders/`):
   ```bash
   npm create vite@latest orders -- --template react-ts
   npm --prefix orders install
   npm --prefix orders install @originjs/vite-plugin-federation
   ```
2. Configure `orders/vite.config.ts`:
   - Add `federation({ name: "orders", filename: "remoteEntry.js", exposes: { "./Orders": "./src/Orders.tsx" }, shared: ["react", "react-dom"] })`.
   - Set unique `server` and `preview` ports (e.g., `5003` with `strictPort: true`).
   - Set `build: { target: "esnext", minify: false }`.
3. Register the remote in `host/vite.config.ts` under `remotes`:
   ```ts
   orders: "http://localhost:5003/assets/remoteEntry.js",
   ```
4. Declare the module in `host/src/remotes.d.ts`:
   ```ts
   declare module "orders/Orders" {
     import { ComponentType } from "react";
     const Orders: ComponentType;
     export default Orders;
   }
   ```
5. Lazily load `<Orders />` in `host/src/App.tsx` inside `<Suspense>`.
6. Build and preview the new remote (`npm --prefix orders run build && npm --prefix orders run preview`) and restart `host`.
