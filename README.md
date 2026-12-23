# Tales of Lucas

Static React reader for standalone and serial fiction. The SPA loads the library and chapter pages at runtime from WordPress. Merges to `main` automatically publish the production build.

## Local development

Use Node 24 LTS for Vite tooling and Bun 1.5.0 for installs and scripts.

```sh
bun install --frozen-lockfile
bun dev
```

- `bun run check` runs formatting checks, linting, type checking, Vitest and a production build.
- `bun format` applies Oxfmt. `bun lint:fix` applies Oxlint fixes.
- `bun run build` produces `dist/`. `bun preview` serves that output locally. Static hosts must serve `index.html` for client-side routes, not missing assets.

## Editing the app

- Start in `src/routes/index.tsx` for the homepage and `src/routes/__root.tsx` for shared layout. TanStack Router regenerates `src/routeTree.gen.ts` during development or build. Commit it with route changes; do not edit it manually.
- Use regular SCSS and BEM (`.story-card`, `.story-card__title`, `.story-card--featured`). Load partials with `@use` from `src/styles/global.scss`. Use Mantine only when a complex control warrants it.
- Write strict TypeScript, named components and `@/` imports. Oxfmt uses 150 columns, two spaces, single quotes and semicolons. Vite enables the experimental Rust React Compiler via `oxc-transform-react`.
- Keep reader content out of Git and public build files. The 18+ prompt is self-declaration only. The session token stays in session storage; preferences and reading positions are device-local. Only the API client should send access headers. Do not store credentials in client-side environment variables.

Use short-lived feature branches and merge after checks pass. Pull requests run checks only.

## Publishing

After checks pass on `main`, a separate GitHub-hosted job publishes only `dist/` to the generated `static` branch. Its commit subject identifies the source revision. Never edit that branch manually. No server credentials are stored in Actions.

The host polls both public Git refs once a minute. It validates the files without running them and switches the live directory atomically only when the build matches the current `main`. Failed checks leave the last working release in place. GitHub reports publication, not host activation: compare the deployed entry point and JS hashes with the `static` branch and test a direct chapter URL. Revert a source change through `main` to roll back.

`ops/` contains the host service, timer and importer. Changes to these require a separate, reviewed host installation; they do not self-update. Run `python3 -B -m unittest discover -s ops` for the importer checks.
