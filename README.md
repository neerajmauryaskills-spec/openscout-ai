# OpenScout AI

Discover, save and compare public GitHub repositories. This is the existing Next.js App Router app for [OpenScout AI](https://openscout-ai.vercel.app/).

## Local development

Use Node 24 and npm. Run `npm ci` followed by `npm run dev`. Open [localhost](http://localhost:3000).

The server reads the optional `GITHUB_TOKEN` from the environment or an ignored `.env.local` file. Use a public-read token. Without it, GitHub's lower anonymous limits apply. README previews always use anonymous requests and render up to 40,000 characters as plain text.

## Verify a production build

```sh
npm run lint
npm run build
npm start
```

In a second PowerShell terminal, run the integration checks against the local server.

```powershell
node --test tests/search.test.mjs
$env:OPENSCOUT_LIVE = "1"
node --test tests/search.test.mjs
```

The second run includes real GitHub calls. Set PORT in both terminals if using a different port. Live checks depend on network access, API quotas and changing public metadata.

## Data and ranking

- POST /api/search accepts a JSON query string field named `query`. Existing query-only requests rank up to ten results using the original score. The search UI explicitly requests a sort and shows up to thirty. Best Match preserves GitHub order within each query variant. Up to four variants run per search.
- GitHub handles the standard language, star, push date, archive, topic, MIT and Apache filters. Other languages and grouped or unknown licenses narrow the retrieved candidates. Active means unarchived. The default excludes forks and archived repositories.
- The OpenScout Score weighs term coverage (40%), push activity (20%), description and topic metadata (15%), logarithmic star adoption (10%), license identification (10%) and status (5%). A query is required. Compare applies the same terms to every project. These signals cannot establish security or production readiness.
- Trending ranks recently created projects by lifetime stars over rolling 1, 7 and 30 day creation windows. The server rounds windows to five minutes and caches up to 100 GitHub requests per warm instance for five minutes. No star history is collected.
- Saved IDs, comparison IDs, recent visits, recent search terms and theme preference stay in this browser's local storage. Search URLs contain the query and filters. Avoid including sensitive information.

## Preview

After approval, push the feature branch to the existing origin. Check the branch preview in the existing Vercel project, including the Preview environment scope for GITHUB_TOKEN. Test search, rate-limit recovery, saved items, comparison and README navigation. Merge only after preview approval.
