import assert from "node:assert/strict";
import { createServer } from "node:http";
import { test } from "node:test";
import { conceptsRoute } from "../api/concepts.js";
import { localConcepts, palettes, styles } from "../lib/concepts.js";
import { browserOptions, cleanArt, drawArt, readGeneratedConcepts, readBrowserConcepts } from "../lib/generative.js";
import { logoSvg } from "../lib/logo.js";

const brief = "A bicycle repair service that comes to the customer.";

test("every style generates three unique concepts and another unused batch", () => {
  for (const style of styles) {
    for (const entry of [brief, "A new direction for building useful things together"]) {
      const first = localConcepts(entry, style);
      const second = localConcepts(entry, style, 1, first.map(({ name }) => name));
      assert.equal(new Set([...first, ...second].map(({ name }) => name)).size, 6);
      assert.ok(first.every(({ name, note }) => name.length <= 32 && note.length > 0));
    }
  }
});

test("SVG escapes custom lettering and can omit its background", () => {
  const logo = { name: 'A & B <Studio>', mark: "orbit" };
  const opaque = logoSvg(logo, palettes[0], "Minimal");
  const clear = logoSvg(logo, palettes[0], "Minimal", true);
  assert.match(opaque, /A &amp; B &lt;Studio&gt;/);
  assert.ok(opaque.includes(palettes[0].paper));
  assert.ok(!clear.includes(palettes[0].paper));
});

async function withServer(handler, callback) {
  const server = createServer(handler);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    return await callback("http://127.0.0.1:" + server.address().port);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test("route advertises local-only mode and validates the optional provider request", async (t) => {
  await withServer(conceptsRoute(() => ""), async (origin) => {
    assert.deepEqual(await (await fetch(origin)).json(), { aiAvailable: false });
    assert.equal((await fetch(origin, { method: "POST" })).status, 503);
  });

  const realFetch = globalThis.fetch;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    if (!String(url).startsWith("https://api.groq.com/")) return realFetch(url, options);
    const request = JSON.parse(options.body);
    assert.equal(request.response_format.json_schema.strict, true);
    assert.equal(JSON.parse(request.messages[1].content).directions.length, 3);
    return Response.json({ choices: [{ message: { content: JSON.stringify({
      concepts: [{ name: "Spoke Bench" }, { name: "Chaincraft" }, { name: "Cycle Circuit" }],
    }) } }] });
  });
  await withServer(conceptsRoute(() => "unit-test-only"), async (origin) => {
    const submit = (body) => fetch(origin, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    assert.equal((await submit({ brief: "", style: "Bold", excluded: [] })).status, 400);
    const response = await submit({ brief, style: "Bold", excluded: [] });
    assert.equal(response.status, 200);
    assert.deepEqual((await response.json()).concepts.map(({ mark }) => mark), ["wheel", "chain", "route"]);
  });
});

test("generated art renders only bounded decorative geometry", () => {
  const art = { motif: "diamond", layout: "stack", copies: 4, angle: 18 };
  assert.match(drawArt(art), /translate\(\d+ \d+\) rotate\(18\)/);
  assert.equal((drawArt(art).match(/<g /g) ?? []).length, 4);
  assert.equal(cleanArt({ ...art, copies: 99 }), null);
  assert.equal(drawArt({ ...art, motif: "<script>" }), "");
  const directions = localConcepts(brief, "Minimal");
  const data = JSON.stringify({ concepts: [{ name: "Fieldnote" }, { name: "Fieldnote" }, { name: null }] });
  assert.deepEqual(readGeneratedConcepts(data, [], directions), [{ ...directions[0], name: "Fieldnote" }]);
});

test("browser naming preserves each distinct brief-led logo direction", () => {
  const options = browserOptions("A neighborhood bakery that delivers fresh bread by bicycle", "Minimal", 0, []);
  const result = readBrowserConcepts("ABA", options);
  assert.deepEqual(result, [options[0][0], options[1][1], options[2][0]]);
  assert.deepEqual(result.map(({ mark }) => mark), ["loaf", "wheat", "oven"]);
  assert.equal(readBrowserConcepts("XAA", options).length, 0);
});

test("different briefs have different names, mark silhouettes and logo treatments", () => {
  const briefs = [
    [brief, ["wheel", "chain", "route"]],
    ["A bakery selling sourdough bread and croissants.", ["loaf", "wheat", "oven"]],
    ["Automatic expense tracking for freelance designers.", ["ledger", "bars", "vault"]],
    ["A podcasting app for independent music and recordings.", ["wave", "record", "play"]],
    ["A wedding photography service for couples.", ["aperture", "frame", "shutter"]],
  ];
  const allNames = new Set();
  for (const [input, marks] of briefs) {
    const concepts = localConcepts(input, "Minimal");
    assert.deepEqual(concepts.map(({ mark }) => mark), marks);
    assert.equal(new Set(concepts.map(({ paletteId }) => paletteId)).size, 3);
    assert.equal(concepts[1].lockup, "horizontal");
    for (const concept of concepts) {
      assert.ok(!allNames.has(concept.name));
      allNames.add(concept.name);
      assert.notEqual(logoSvg(concept, palettes[0], "Minimal"), logoSvg({ ...concept, mark: "unrecognized" }, palettes[0], "Minimal"));
    }
  }
  const cyclingTracker = localConcepts("An app to log and track my bike rides and stats.", "Minimal");
  const cyclingRepair = localConcepts(brief, "Minimal");
  assert.notDeepEqual(cyclingTracker.map(({ name }) => name), cyclingRepair.map(({ name }) => name));
});
