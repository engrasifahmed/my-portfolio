// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";

import { readBodyWithLimit } from "./readBody.ts";

function chunked(chunks: Uint8Array[], onPull = () => {}) {
  let i = 0;
  const body = new ReadableStream<Uint8Array>({
    pull(c) {
      onPull();
      if (i < chunks.length) c.enqueue(chunks[i++]);
      else c.close();
    },
  });
  return new Request("http://localhost/", { method: "POST", body, duplex: "half" } as RequestInit);
}

test("joins chunks, including a character split across them", async () => {
  const bytes = new TextEncoder().encode("হ্যালো");
  assert.equal(await readBodyWithLimit(chunked([bytes.slice(0, 4), bytes.slice(4)]), 100), "হ্যালো");
});

test("stops reading a chunked body once it is over the limit", async () => {
  let pulls = 0;
  const request = chunked(Array(1000).fill(new Uint8Array(1024)), () => pulls++);
  assert.equal(await readBodyWithLimit(request, 4096), null);
  assert.ok(pulls < 10, `read ${pulls} chunks`);
});
