import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const base = process.env.TEST_ORIGIN;
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/);
assert.equal(process.env.DISPOSABLE_DATABASE, "yes");
const headers = {
  Authorization: "Bearer " + process.env.PORTFOLIO_ADMIN_PASSWORD,
};
const api = (method = "GET", body) =>
  fetch(base + "/api/admin", { method, headers, body });
const get = async () => {
  const res = await api();
  assert.equal(res.status, 200);
  return res.json();
};
const data = await get();
assert.equal(data.cloud, true);
assert.equal(
  data.telegram,
  false,
  "Disable Telegram on the disposable server before testing",
);
const record = JSON.stringify(data);
assert.equal((await api("PUT", record)).status, 200);
assert.equal((await api("PUT", record)).status, 409);
const img = await api("POST", await readFile("public/work/huda.webp"));
assert.equal(img.status, 200);
assert.equal((await fetch(base + (await img.json()).path)).status, 200);
const brief = {
  name: "TEST",
  phone: "",
  email: "test@example.org",
  budget: "",
  service: "test",
  brief: "disposable test",
};
const response = await fetch(base + "/api/brief", {
  method: "POST",
  headers: { "Sec-Fetch-Site": "same-origin" },
  body: JSON.stringify(brief),
});
assert.equal(response.status, 201);
const duplicate = await fetch(base + "/api/brief", {
  method: "POST",
  headers: { "Sec-Fetch-Site": "same-origin" },
  body: JSON.stringify(brief),
});
assert.equal(duplicate.status, 200);
assert.deepEqual(await duplicate.json(), await response.json());
const request = (await get()).requests.find(
  (r) => r.brief.brief === brief.brief,
);
assert.equal(request.status, "new");
assert.equal(
  (
    await fetch(base + "/api/admin?inbox", {
      method: "PATCH",
      headers,
      body: JSON.stringify({ id: request.id, status: "progress" }),
    })
  ).status,
  204,
);
assert.equal(
  (await get()).requests.find((r) => r.id === request.id).status,
  "progress",
);
assert.equal(
  (await api("DELETE", JSON.stringify({ id: request.id }))).status,
  204,
);
assert.equal(
  (
    await fetch(base + "/api/stats", {
      method: "POST",
      body: JSON.stringify({ event: "visit", path: "home" }),
    })
  ).status,
  204,
);
assert.ok((await get()).counts.length);
console.log(
  "Passed database save, revision conflict, upload, inbox, deletion and event counters.",
);
