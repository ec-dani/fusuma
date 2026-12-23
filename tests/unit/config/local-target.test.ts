import { describe, expect, it } from "vitest";

import { isLocalSupabaseUrl } from "@/server/config/local-target";

// Destino local de la base (T5-06, TP-24, DM-11): solo `localhost`, `127.0.0.1` y `[::1]`, por
// host exacto. Lo que se parezca o no se pueda interpretar no es local.
describe("isLocalSupabaseUrl", () => {
  it("TP-24 localhost, 127.0.0.1 y [::1] son locales, con o sin puerto y con http o https", () => {
    for (const url of [
      "http://localhost",
      "http://localhost:54321",
      "https://localhost:54321",
      "http://127.0.0.1:54321",
      "https://127.0.0.1",
      "http://[::1]",
      "http://[::1]:54321",
      "HTTP://LOCALHOST",
      "http://LocalHost:54321/rest/v1",
    ]) {
      expect(isLocalSupabaseUrl(url), url).toBe(true);
    }
  });

  it("TP-24 los hosts que se parecen a uno local no lo son", () => {
    for (const url of [
      "https://localhost.evil.example",
      "https://127.0.0.1.evil.example",
      "https://localhost@evil.example",
      "https://127.0.0.1@evil.example:54321",
      "https://evil.example/localhost",
      "https://evil.example/?host=127.0.0.1",
      "http://localhost.",
      "http://127.0.0.2:54321",
      "http://0.0.0.0:54321",
      "http://[::2]",
      "https://proyecto.supabase.co",
    ]) {
      expect(isLocalSupabaseUrl(url), url).toBe(false);
    }
  });

  it("TP-24 una cadena que no se puede interpretar no es local", () => {
    for (const url of [
      "",
      "   ",
      "localhost",
      "evil.example/localhost",
      "127.0.0.1:54321",
      "no es una url",
    ]) {
      expect(isLocalSupabaseUrl(url), url).toBe(false);
    }
  });
});
