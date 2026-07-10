import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { FIXTURES, REF_ISO } from "./fixtures.mjs";

const require = createRequire(import.meta.url);
const cjs = require("../src/index.cjs");
const { suggest: suggestCjs } = cjs;

const NOW = new Date(REF_ISO);
const OPTS = {
  now: NOW,
  default_time: { hours: 8, minutes: 0 },
  future_offset_ms: 60_000
};

function matches(date, expect) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return false;
  if (expect.anyValid) return true;
  if (expect.y != null && date.getFullYear() !== expect.y) return false;
  if (expect.mo != null && date.getMonth() !== expect.mo) return false;
  if (expect.d != null && date.getDate() !== expect.d) return false;
  if (expect.h != null && date.getHours() !== expect.h) return false;
  if (expect.mi != null && date.getMinutes() !== expect.mi) return false;
  if (expect.dow != null && date.getDay() !== expect.dow) return false;
  return true;
}

describe("timesuggest (CJS)", () => {
  it("exports suggest", () => {
    assert.equal(typeof suggestCjs, "function");
  });

  it("parses compact 8a", () => {
    const d = suggestCjs("8a", OPTS)[0]?.date;
    assert.equal(d?.getHours(), 8);
  });
});

describe("timesuggest fixtures", async () => {
  const { suggest } = await import("../src/index.js");

  it(`passes all ${FIXTURES.length} fixtures`, () => {
    const failures = [];
    for (const f of FIXTURES) {
      const top = suggest(f.input, OPTS)[0]?.date;
      if (!matches(top, f.expect)) {
        failures.push(`${f.id} "${f.input}" → ${top}`);
      }
    }
    assert.equal(failures.length, 0, failures.slice(0, 10).join("\n"));
  });

  it("returns sideTitle", () => {
    const s = suggest("tomorrow", OPTS)[0];
    assert.ok(s?.sideTitle);
    assert.equal(s?.formatted, "tomorrow");
  });
});
