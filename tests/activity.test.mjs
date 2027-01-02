import {test} from "node:test";
import assert from "node:assert/strict";

const origin = "http://127.0.0.1:" + (process.env.PORT || 3000);
test("activity accepts fixed first-party events only", async () => {
  const send = async (action, site=origin) => (await fetch(origin+"/api/activity/"+action,{
    method:"POST", headers:{origin:site, "X-OpenScout-Action":"1"}
  })).status;
  for(const action of ["search","return","share","github","save","download"]) {
    assert.equal(await send(action),204);
  }
  assert.equal(await send("unknown"),400);
  assert.equal(await send("search","https://example.org"),400);
});
