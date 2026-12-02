# DNS Maritime Atlas (2026)

Interactive study platform for **Diploma in Nautical Science (DNS)** sponsorship exams and interviews — built with **Bun, Astro, Vite, Vue 3, Tailwind CSS v4, Leaflet, and Three.js**.

## Local Development

```bash
bun install
bun run dev
```

## Verification & Production Build

```bash
bun run verify
```

This runs:
1. `bun run typecheck` (`tsc --noEmit`)
2. `bun run verify:routes` (verifies all 71 ports / 4,970 pairs + Suez/Cape/Panama/NSR/Lombok routing)
3. `bun run build` (static production output in `dist/`)

## Cloudflare Pages + GitHub Actions CI/CD Setup

The workflow in `.github/workflows/ci-cd.yml` runs `typecheck`, `verify:routes`, and `astro build` on every push and pull request to `main`, and deploys `dist/` to **Cloudflare Pages** only after the build succeeds on `main`.

1. **Create a Cloudflare Pages project** named `dns-maritime-atlas` in your Cloudflare Dashboard (Workers & Pages → Create → Pages → Direct Upload or placeholder, or set a custom name via `CF_PAGES_PROJECT_NAME`).
2. **Add GitHub Repository Secrets** (`Settings → Secrets and variables → Actions → Secrets`):
   - `CLOUDFLARE_API_TOKEN`: Cloudflare API token with **Account → Cloudflare Pages → Edit** permission.
   - `CLOUDFLARE_ACCOUNT_ID`: Your Cloudflare Account ID (visible on the Cloudflare Dashboard overview).
3. *(Optional)* **Add GitHub Repository Variable** (`Settings → Secrets and variables → Actions → Variables`):
   - `CF_PAGES_PROJECT_NAME`: Custom Cloudflare Pages project name if different from `dns-maritime-atlas`.
4. **Push to `main`**:

```bash
git remote add origin https://github.com/<your-username>/dns-maritime-atlas.git
git push -u origin main
```
