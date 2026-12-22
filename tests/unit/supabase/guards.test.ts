import { describe, expect, it, vi } from "vitest";

import {
  authorizeAdmin,
  authorizeUser,
  type GuardClient,
} from "@/server/supabase/guards";

// Núcleo de las guardas (T2-11, CA-2 a CA-4): identidad con getClaims y rol de `profiles`.
// Cierran en fallo: ante cualquier duda, `forbidden`.
const USER_ID = "11111111-1111-1111-1111-111111111111";
const FORBIDDEN = { ok: false, code: "forbidden" } as const;

type ClaimsReply = { data: unknown; error: unknown };
type ProfileReply = { data: unknown; error: unknown };

function fakeClient(options: {
  claims?: ClaimsReply | (() => Promise<ClaimsReply>);
  profile?: ProfileReply | (() => Promise<ProfileReply>);
}) {
  const getClaims = vi.fn(
    typeof options.claims === "function"
      ? options.claims
      : async () => options.claims ?? { data: null, error: null },
  );
  const getSession = vi.fn();
  const eq = vi.fn();
  const maybeSingle = vi.fn(
    typeof options.profile === "function"
      ? options.profile
      : async () => options.profile ?? { data: null, error: null },
  );
  const select = vi.fn(() => ({ eq }));
  eq.mockReturnValue({ maybeSingle });
  const from = vi.fn(() => ({ select }));
  const client = { auth: { getClaims, getSession }, from };
  return {
    client: client as unknown as GuardClient,
    getClaims,
    getSession,
    from,
    select,
    eq,
    maybeSingle,
  };
}

function claims(extra: Record<string, unknown> = {}): ClaimsReply {
  return {
    data: { claims: { sub: USER_ID, role: "authenticated", ...extra } },
    error: null,
  };
}

const owner: ProfileReply = { data: { role: "owner" }, error: null };
const admin: ProfileReply = { data: { role: "admin" }, error: null };

describe("authorizeUser: sin sesión", () => {
  it("TP-10 sin claims devuelve forbidden y no consulta profiles", async () => {
    const f = fakeClient({ claims: { data: null, error: null } });
    expect(await authorizeUser(f.client)).toEqual(FORBIDDEN);
    expect(f.from).not.toHaveBeenCalled();
  });

  it("TP-10 con error de getClaims devuelve forbidden y no consulta profiles", async () => {
    const f = fakeClient({
      claims: { data: null, error: { message: "jwt expired" } },
    });
    expect(await authorizeUser(f.client)).toEqual(FORBIDDEN);
    expect(f.from).not.toHaveBeenCalled();
  });

  it("TP-10 con error de getClaims devuelve forbidden aunque traiga claims", async () => {
    const f = fakeClient({
      claims: { ...claims(), error: { message: "jwt malformed" } },
      profile: admin,
    });
    expect(await authorizeUser(f.client)).toEqual(FORBIDDEN);
    expect(f.from).not.toHaveBeenCalled();
  });

  it("TP-10 con un sub vacío devuelve forbidden y no consulta profiles", async () => {
    const f = fakeClient({ claims: claims({ sub: "" }), profile: admin });
    expect(await authorizeUser(f.client)).toEqual(FORBIDDEN);
    expect(f.from).not.toHaveBeenCalled();
  });

  it("TP-10 sin sub en los claims devuelve forbidden y no consulta profiles", async () => {
    const f = fakeClient({
      claims: { data: { claims: { role: "authenticated" } }, error: null },
    });
    expect(await authorizeUser(f.client)).toEqual(FORBIDDEN);
    expect(f.from).not.toHaveBeenCalled();
  });

  it("TP-10 un JWT con role anon (firma válida) devuelve forbidden y no consulta profiles", async () => {
    const f = fakeClient({ claims: claims({ role: "anon" }), profile: admin });
    expect(await authorizeUser(f.client)).toEqual(FORBIDDEN);
    expect(f.from).not.toHaveBeenCalled();
  });

  it("TP-10 si getClaims lanza una excepción devuelve forbidden", async () => {
    const f = fakeClient({
      claims: async () => {
        throw new Error("red caída");
      },
    });
    expect(await authorizeUser(f.client)).toEqual(FORBIDDEN);
  });

  it("TP-10 la identidad sale de getClaims y nunca de getSession", async () => {
    const f = fakeClient({ claims: claims(), profile: owner });
    await authorizeUser(f.client);
    expect(f.getClaims).toHaveBeenCalledTimes(1);
    expect(f.getSession).not.toHaveBeenCalled();
  });
});

describe("authorizeUser: con sesión", () => {
  it("TP-10 devuelve el id y el rol de profiles, filtrando por el sub de los claims", async () => {
    const f = fakeClient({ claims: claims(), profile: owner });
    expect(await authorizeUser(f.client)).toEqual({
      ok: true,
      session: { userId: USER_ID, role: "owner" },
    });
    expect(f.from).toHaveBeenCalledWith("profiles");
    expect(f.select).toHaveBeenCalledWith("role");
    expect(f.eq).toHaveBeenCalledWith("id", USER_ID);
  });

  it("TP-10 sin perfil devuelve forbidden", async () => {
    const f = fakeClient({
      claims: claims(),
      profile: { data: null, error: null },
    });
    expect(await authorizeUser(f.client)).toEqual(FORBIDDEN);
  });

  it("TP-10 con un rol de profiles que no es admin ni owner devuelve forbidden", async () => {
    for (const role of ["superuser", "", null, 1]) {
      const f = fakeClient({
        claims: claims(),
        profile: { data: { role }, error: null },
      });
      expect(await authorizeUser(f.client), String(role)).toEqual(FORBIDDEN);
    }
  });

  it("TP-10 si la consulta de profiles falla devuelve forbidden", async () => {
    const f = fakeClient({
      claims: claims(),
      profile: { data: { role: "admin" }, error: { message: "boom" } },
    });
    expect(await authorizeUser(f.client)).toEqual(FORBIDDEN);
  });

  it("TP-10 si la consulta de profiles lanza una excepción devuelve forbidden", async () => {
    const f = fakeClient({
      claims: claims(),
      profile: async () => {
        throw new Error("timeout");
      },
    });
    expect(await authorizeUser(f.client)).toEqual(FORBIDDEN);
  });
});

describe("resultado forbidden", () => {
  it("TP-10 es un objeto congelado que un consumidor no puede alterar", async () => {
    const f = fakeClient({ claims: { data: null, error: null } });
    const result = await authorizeUser(f.client);
    expect(Object.isFrozen(result)).toBe(true);
  });
});

describe("authorizeAdmin", () => {
  it("TP-10 acepta al administrador", async () => {
    const f = fakeClient({ claims: claims(), profile: admin });
    expect(await authorizeAdmin(f.client)).toEqual({
      ok: true,
      session: { userId: USER_ID, role: "admin" },
    });
  });

  it("TP-10 rechaza al responsable con forbidden", async () => {
    const f = fakeClient({ claims: claims(), profile: owner });
    expect(await authorizeAdmin(f.client)).toEqual(FORBIDDEN);
  });

  it("TP-10 user_metadata.role admin y app_metadata no conceden nada si profiles dice owner", async () => {
    const f = fakeClient({
      claims: claims({
        user_metadata: { role: "admin" },
        app_metadata: { role: "admin" },
      }),
      profile: owner,
    });
    expect(await authorizeAdmin(f.client)).toEqual(FORBIDDEN);
  });

  it("TP-10 sin sesión devuelve forbidden y si getClaims lanza también", async () => {
    const sinSesion = fakeClient({ claims: { data: null, error: null } });
    expect(await authorizeAdmin(sinSesion.client)).toEqual(FORBIDDEN);
    const lanza = fakeClient({
      claims: async () => {
        throw new Error("boom");
      },
    });
    expect(await authorizeAdmin(lanza.client)).toEqual(FORBIDDEN);
  });
});
