import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const VERCEL_JSON = resolve(process.cwd(), "vercel.json");

describe("VER-05 vercel.json", () => {
  it("VER-05 vercel.json fija la región fra1", () => {
    const config = JSON.parse(readFileSync(VERCEL_JSON, "utf8")) as {
      regions?: unknown;
    };

    expect(config.regions).toEqual(["fra1"]);
  });
});
