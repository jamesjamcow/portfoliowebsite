# portfoliowebsite

Personal portfolio site built with Vite, React, TypeScript and Tailwind CSS.

## Scripts

- `npm run dev`: start the dev server
- `npm run build`: type-check and build to `dist/`
- `npm run lint`: lint with Oxlint
- `npm run preview`: serve the production build

## Base path

The build uses `VITE_BASE_URL` as its base path and falls back to `/portfoliowebsite`.
Set `VITE_BASE_URL=/` for deploys served from the domain root, such as Vercel.
