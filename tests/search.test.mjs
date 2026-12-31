// Run against a local production build with node --test tests/search.test.mjs.
// Set OPENSCOUT_LIVE=1 to include GitHub requests.
import { test } from "node:test";
import assert from "node:assert/strict";

async function post(body, status = 200) {
  const response = await fetch(
    "http://127.0.0.1:" + (process.env.PORT || 3000) + "/api/search",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    },
  );
  const result = await response.json();
  assert.equal(response.status, status, result.error);
  return result;
}

test("conversation returns guidance without repository results", async () => {
  for (const query of ["hi", "Hello!", "help", "what can you do?"]) {
    const response = await post({ query });
    assert.equal(response.type, "message");
    assert.ok(response.message);
    assert.deepEqual(response.results, []);
  }
});

test("reject invalid requests", async () => {
  for (const body of [
    {},
    { query: "a".repeat(501) },
    { id: "owner/.." },
    { query: "react", sort: "invalid" },
    { language: "Python is:private" },
  ]) {
    assert.ok((await post(body, 400)).error);
  }
});

const live = { skip: process.env.OPENSCOUT_LIVE !== "1" };
test(
  "search, filter and rescore public repositories consistently",
  live,
  async () => {
    const query = "automation";
    const { results } = await post({
      query,
      language: "Python",
      stars: "100",
      sort: "Most Stars",
    });
    assert.ok(results.length);
    for (const [index, repo] of results.entries()) {
      assert.equal(repo.language, "Python");
      assert.ok(repo.stars >= 100);
      assert.ok(!index || results[index - 1].stars >= repo.stars);
      assert.ok(repo.health >= 0 && repo.health <= 100);
      assert.equal(
        repo.health,
        Object.values(repo.points).reduce((s, n) => s + n, 0),
      );
      assert.equal(repo.relevance, repo.openscout_score);
      assert.ok(repo.openscout_score >= 0 && repo.openscout_score <= 100);
      assert.equal(repo.github_url, "https://github.com/" + repo.repository);
    }
    const detail = await post({ id: results[0].repository, query });
    assert.equal(detail.results[0].health, results[0].health);
    assert.equal(detail.results[0].openscout_score, results[0].openscout_score);
  },
);

test(
  "trending ranks by total stars and leaves query scores empty",
  live,
  async () => {
    const { results } = await post({ period: "This Week" });
    assert.ok(results.length);
    results.forEach((r, i) => {
      assert.ok(Number.isFinite(r.health));
      assert.equal(r.openscout_score, null);
      assert.ok(!i || results[i - 1].stars >= r.stars);
    });
  },
);

test("Rising Gems are 30 to 90 days old and star ordered", live, async () => {
  const { results } = await post({ period: "Rising Gems (30–90d)" });
  assert.ok(results.length);
  for (const [i, r] of results.entries()) {
    const age = (Date.now() - Date.parse(r.created)) / 86400000;
    assert.ok(age >= 30 && age < 90.02);
    if (i) assert.ok(results[i - 1].stars >= r.stars);
  }
});

test("Hindi project requests match English repository terms",live,async()=>{
const request={id:"vercel/next.js"};
const hindi=await post({...request, query:"मुझे जावास्क्रिप्ट में वेबसाइट बनानी है"});
const english=await post({...request,query:"javascript website"});
assert.deepEqual(hindi.results[0].evidence_found,english.results[0].evidence_found);
assert.deepEqual(hindi.results[0].not_verified,english.results[0].not_verified);
assert.ok(hindi.results[0].evidence_found.includes("javascript"));
});
test("hidden gems use a bounded star range",live,async()=>{
const {results}=await post({hidden:"1"});
assert.ok(results.length);
for(const r of results)assert.ok(r.stars>=10&&r.stars<=500);
});
