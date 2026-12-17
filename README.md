# yourpasswordsucks.com

A private, client-side password strength checker. The site is built with React and
Vite, and GitHub Pages serves the generated static files. Password checks happen
in the browser; there is no application server or analytics.

Strength estimates use the local zxcvbn-ts pattern matcher. The displayed
effective bits are `log2(estimated guesses)`; the familiar character-set formula
is shown as the idealized case for truly random strings, not used to overrate
human-chosen passwords. Offline crack times show both illustrative fast-hash
(10 billion guesses per second) and slow-hash (10,000 guesses per second)
scenarios. Actual attack costs vary with hardware and password-hashing settings.

## Local development

Requires Node.js 26 (the current LTS). The version is pinned in `.nvmrc`, so
`nvm use` (or `fnm use`) picks it up, and `.npmrc` sets `engine-strict` so npm
refuses to install on an older Node.

```sh
npm ci
npm run dev
```

Run the unit tests (Vitest, with Testing Library for the UI) with:

```sh
npm test
```

Create the production site with:

```sh
npm run build
```

Vite writes the static site to `dist/`.

## CI and deployment

- **Pull requests** run the tests and build through `.github/workflows/ci.yml`.
  The `build` check is required before anything merges into `main`.
- **Pushes to `main`** build and deploy `dist/` to GitHub Pages through
  `.github/workflows/static.yml`.
- **Dependabot** opens grouped weekly PRs for npm and GitHub Actions updates.
  Minor and patch updates merge automatically once CI passes; major updates
  wait for review.
