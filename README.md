# FOL Digital Library

Standard Vite + React + TypeScript frontend for the FOL Digital Library.

## Prerequisites

- Node.js 18+ and npm

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

## Build for Production

```bash
npm run build
```

The compiled static site is output to the `dist/` directory.

To preview the production build locally:

```bash
npm run preview
```

## Deploying on Vercel

1. Connect the repository to Vercel.
2. `vercel.json` configures:
   - **Framework**: `vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Rewrites**: All routes rewrite to `/index.html` for SPA navigation and refreshes.
