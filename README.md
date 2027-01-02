# OpenScout AI

Neeraj Maurya maintains this independent GitHub project discovery tool at **[www.openscoutai.online](https://www.openscoutai.online/)**. It is separate from the similarly named agent coordination and Reddit marketing products. No account, payment or API key is needed to search.

[About the maintainer](https://www.openscoutai.online/about) · [Verify downloads and report security issues](https://www.openscoutai.online/safety) · [Privacy](https://www.openscoutai.online/privacy)

Find public GitHub projects for a specific idea and compare up to four against the same requirements. OpenScout shows which search terms matched, when code was last pushed and what license GitHub reports.

**[Try OpenScout](https://www.openscoutai.online/) · [Search React dashboards](https://www.openscoutai.online/search?q=React+dashboard) · [Explore trending projects](https://www.openscoutai.online/trending)**

![OpenScout discovery page with project search, examples and recently created repositories](docs/images/discover.png)

## From an idea to a shortlist

1. **Describe the project.** Try `Python web framework`. Use the filters to narrow by language, license or last push. Copy the URL to share the search.
2. **Inspect a result.** Open **View Details** for metadata, a plain-text README preview and matched or unverified terms.
3. **Compare alternatives.** Select **Compare** on two to four cards or enter GitHub names such as `pallets/flask` and `fastapi/fastapi` on the [comparison page](https://www.openscoutai.online/compare). Enter one shared requirement and select **Evaluate**.
4. **Save what looks promising.** Bookmarks stay in this browser. Check the actual implementation and license before adopting a dependency.

![Side-by-side evaluation of FastAPI, Flask and Django for a Python web framework](docs/images/compare.png)

Screenshots show a local build using live public GitHub data. Counts and rankings change over time.

## Feedback and bugs

[Share product feedback](https://github.com/neerajmauryaskills-spec/openscout-ai/issues/new?template=feedback.yml) or [report a bug](https://github.com/neerajmauryaskills-spec/openscout-ai/issues/new?template=bug.yml). Issues are public. For private reports, [email Neeraj](mailto:neerajmaurya20052005@gmail.com). Please exclude credentials and confidential search terms.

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

## Analytics and release checks

The Vercel Web Analytics integration removes query strings and fragments from page URLs and groups repository detail paths under `/repository`. No custom search or feedback events are sent. See the [Vercel setup guide](https://vercel.com/docs/analytics/quickstart) for the project dashboard switch.

Verify a feature branch in the existing Vercel project before merging. Check the Preview environment scope for `GITHUB_TOKEN`, then test search, saved items, comparison and README navigation. GitHub issue forms become available when the templates reach the default branch. After deployment, verify page views in Analytics and open both issue forms without submitting test issues.
