# GitHub Actions and Vercel

The [workflow](../.github/workflows/deploy.yml) runs lint, type checks, tests and a production build before deployment. 

The workflow uses the native Vercel CLI on Ubuntu x64. Windows x64 gets the matching local executable. Keep both optional packages at the same version and install with optional dependencies enabled. When updating the CLI, verify the executable paths in both deployment jobs and run `npm audit` and `npm audit --omit=dev`.

## Configure before pushing

- Set main as the default branch. Enable Actions with read-only default permissions, protect main, require the Check portfolio job, and restrict writers and workflow edits to trusted contributors.
- Use one Next.js project in your existing Vercel Hobby team for both Preview and Production. Leave Vercel Git disconnected and keep [vercel.json](../vercel.json) on every branch with git.deploymentEnabled set to false.
- Include the saved public content directory in the release. Configure the production editor using the steps below. Never upload the private .portfolio-admin directory.
- In GitHub Settings → Environments, create `production` and optionally `preview`. Enable required reviewers on each before adding credentials. Restrict production to the main branch. If you are the only reviewer, allow self-review.
- In each protected environment add three environment secrets named `VERCEL_TOKEN`, `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`. Use the same team ID and project ID in both. You can use the same team token or issue separate tokens for independent rotation. Keep tokens out of repository secrets. Remove any obsolete repository-level preview credentials.
- Leave both mode variables unset for checks only. Enable each independently under Settings → Secrets and variables → Actions → Variables after configuring its protection rules.

## Choose the production gate

**Public repository or private with reviewers** — Create the production GitHub environment, add required reviewers and restrict deployment branches to main. Disable bypass and self-review when practical. After confirming the protection rule, set the Actions repository variable PRODUCTION_MODE to reviewed. Pushes to main then wait for approval. Public repositories skip production until this variable is set. The YAML cannot create reviewer policies.

**Private repository without reviewers** — Leave PRODUCTION_MODE unset. Only Actions → Validate and deploy → Run workflow → main can deploy production. For plans that lack environments altogether, remove the single environment line from the production job and store the three production secrets as repository secrets. This requires trusting everyone with write access because they can modify workflows. Prefer environment secrets wherever available.

## Preview behavior

Set the repository variable `PREVIEW_MODE` to `reviewed` to request a preview after validation on non-main pushes and same-repository pull requests. Review the exact commit, workflow and dependency changes before approving. A team token can access production even though the preview command targets Preview. Skip approval for untrusted changes. Fork PRs and Dependabot PRs run validation only. Concurrent previews of the same commit can cancel one another.

[GitHub environment rules](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments) · [Vercel Git configuration](https://vercel.com/docs/project-configuration/git-configuration)

## Persistent editor on Vercel

1. Create a dedicated persistent Upstash Redis database with eviction disabled. Keep the database across releases. Use a separate database for any experiments.
2. In Vercel project settings, add five server-only environment variables scoped to Production. Copy UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN from the database REST console. Use the read/write token. Set PORTFOLIO_OWNER to the complete single-line value in the laptop's .portfolio-admin/vercel-owner.txt. This contains the username and salted password hash. Keep it secret. Set GMAIL_USER to your Gmail address and GMAIL_APP_PASSWORD to a dedicated Google app password. Redeploy after changing environment variables. Test a submission from the deployed domain and verify receipt.
3. Enable Vercel system environment variables and deploy once. Open /admin over HTTPS. The first visit initializes the owner in Redis. Sign in and choose Change password to rotate credentials. Redis keeps the updated account across deployments. Do not clear the database or the original seed could become active again.
4. Save an edit and refresh the public URL. Content and new uploads are stored in Redis. Keep the original content folder in future releases for any files still referenced from the first build. The database takes precedence over the bundled text after the first cloud save. Old uploads continue to use storage. Monitor database quotas and keep backups.

Preview deployments use bundled content with no editor or email delivery. Keep production secrets out of previews. Local editing uses the same database as production whenever your local Redis credentials point to that database.

## Automatic GitHub commits

1. Create a [fine-grained GitHub token](https://github.com/settings/personal-access-tokens/new) for Rakesh473. Under Only select repositories choose Portfolio. Grant Contents read and write, with the default metadata access. Leave Actions, Workflows and administration permissions off. Set an expiration and renew the token before it expires.
2. Save the value as the server-only secret `PORTFOLIO_GITHUB_TOKEN` in Vercel Production before the first deployment. To enable real commits from your laptop too, set it in the ignored `.env.local` and restart the server. Local testing with the token publishes real changes. Never put it in tracked files, client variables or Preview.
3. In the editor, choose Sync to GitHub to backfill existing content. Save changes automatically commits the validated public profile and uploaded files to `main`. Unchanged content creates no commit. Passwords, sessions, messages and unsaved previews are excluded. All saved portfolio data, including hidden sections, is public in Git history. Removing an upload from the current version cannot erase past commits.
4. The editor saves to storage first. If GitHub fails, use Retry sync or reopen the editor and select Sync to GitHub. Check token expiry, repository permissions and branch rules if failures persist. Recovery syncs the latest saved snapshot. It does not replay missed intermediate edits. Avoid concurrent manual changes to `content/site.json` and the managed UUID files in `content/media/`. Pull main before making code changes.

Admin commits include `[skip ci]`. The push workflow also ignores content-only changes. Keep Vercel Git integration disconnected. Redis serves edits immediately without a rebuild. GitHub copies are public backups and bundled defaults. A deployed site needs the updated application code and token before it can sync.
