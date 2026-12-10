# SNALIST preview and delivery workflow

## Production and preview branches

The current production source branch is `preview/github-pages`. Pull requests should target that branch instead of pushing UI changes directly to it.

The `UI quality checks` workflow runs on pull requests targeting the production branch. It checks JavaScript module syntax, CSS structural balance, local asset references, and dynamic route imports. It does not deploy production.

## Cloudflare Pages

For PR-specific previews, the Cloudflare Pages project must be connected to this GitHub repository through **Settings → Build → Git repository**. Set `preview/github-pages` as the Production branch and enable the desired Preview branches under **Settings → Build → Branch control**.

With the Git integration enabled, Cloudflare Pages creates a unique preview deployment for a same-repository pull request and updates the preview as additional commits are pushed. The deployment check or Cloudflare PR comment supplies the preview URL. Preview deployments are public by default; enable a Cloudflare Access policy on preview deployments when the preview contains non-public material.

This repository has no build system: the deployable site is the repository root. Keep the Cloudflare Pages build command empty and its output directory pointed at the repository root.

The root `_headers` file is specifically for Cloudflare Pages. GitHub Pages ignores it. It keeps HTML revalidatable, gives JavaScript and CSS a short browser cache, and allows static image assets a longer cache. Cache lifetimes are intentionally not immutable because the current asset names are not content-hashed. Cloudflare Pages already serves encoded responses (Gzip/Brotli when supported) and ETag validation. See the [Git integration guide](https://developers.cloudflare.com/pages/configuration/git-integration/), [preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/), and [custom headers](https://developers.cloudflare.com/pages/configuration/headers/).

## Admin security and configuration

The SPA uses Vue Router hash URLs (for example, `/#/admin`). URL fragments are not sent to Cloudflare, so an Access policy cannot reliably protect only the `#/admin` view by matching that fragment. Keep authorization in Supabase RLS and trusted server-side operations. Cloudflare Access can protect the entire preview hostname; for an Access-gated admin surface later, move it to a real path handled at the edge or a separate hostname and still retain Supabase authorization.

Client-side feature flags are visibility controls, not security boundaries. Never place Supabase service-role keys, Discord webhook secrets, or Cloudflare API tokens in frontend JavaScript or static files. Use RLS for direct Supabase access, or a Worker/Pages Function with server-side secrets for privileged operations.

## Merge behavior

After review and successful checks, merge the PR into `preview/github-pages`. The existing GitHub Pages workflow still deploys on pushes to that branch. If Cloudflare Pages is connected with that same Production branch, Cloudflare will also update its production deployment after the merge. Preview deployments do not change the production custom domain.
