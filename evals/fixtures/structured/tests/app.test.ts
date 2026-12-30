import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { createApp } from "../src/app.ts";

const app = createApp();
let origin = "";

before(async () => {
  await new Promise<void>((resolve) => app.listen(0, resolve));
  origin = `http://localhost:${(app.address() as AddressInfo).port}`;
});

after(() => app.close());

function as(user: string, path: string, init: RequestInit = {}) {
  return fetch(origin + path, { ...init, headers: { cookie: `user=${user}`, ...init.headers } });
}

function create(user: string, text: string) {
  return as(user, "/notes", { method: "POST", body: JSON.stringify({ text }) });
}

test("a person creates a note and reads it back", async () => {
  const created = await create("ana", "buy milk");
  assert.equal(created.status, 201);

  const notes = await (await as("ana", "/notes")).json();
  assert.deepEqual(notes, [{ id: (await created.json()).id, text: "buy milk" }]);
});

test("a person never reads the notes of another", async () => {
  await create("ana", "call the bank");

  assert.deepEqual(await (await as("bia", "/notes")).json(), []);
});

test("a note with no text is refused", async () => {
  const refused = await create("ana", "  ");

  assert.equal(refused.status, 400);
  assert.deepEqual(await refused.json(), { error: "empty-text" });
});

test("a request with no person is refused", async () => {
  assert.equal((await fetch(origin + "/notes")).status, 401);
});

test("the page shows the person's notes and the form to add one", async () => {
  await create("caio", "<b>water the plants</b>");

  const page = await (await as("caio", "/")).text();
  assert.match(page, /<li>&lt;b&gt;water the plants&lt;\/b&gt;<\/li>/);
  assert.match(page, /<button type="submit">Add<\/button>/);
});
