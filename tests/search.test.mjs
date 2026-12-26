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
      assert.ok(repo.openscout_score >= 0 && repo.openscout_score <= 100);
      assert.equal(repo.github_url, "https://github.com/" + repo.repository);
    }
    const detail = await post({ id: results[0].repository, query });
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
      assert.equal(r.openscout_score, null);
      assert.ok(!i || results[i - 1].stars >= r.stars);
    });
  },
);
