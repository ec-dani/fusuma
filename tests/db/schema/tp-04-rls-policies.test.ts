// RLS y políticas (T2-06, CA-12). Contra la base local recreada con `supabase db reset`. Sustituye a
// «TP-04 profiles y categories tienen RLS activado y ninguna política» de T2-01 (DD-8 de T2-04).
// Primera versión de TP-04; T2-10 la pasa al proyecto db de Vitest.
// Se lanza con `node --test --test-concurrency=1 tests/db/schema/tp-04-rls-policies.test.ts`.
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { query, resetDatabase } from "./stack.ts";

before(() => resetDatabase());

test("TP-04 las cuatro tablas tienen RLS activado", () => {
  const tables = query(
    `select c.relname, c.relrowsecurity
       from pg_catalog.pg_class c
       join pg_catalog.pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'r'
      order by c.relname`,
  );
  assert.deepEqual(tables, [
    { relname: "categories", relrowsecurity: true },
    { relname: "profiles", relrowsecurity: true },
    { relname: "ticket_events", relrowsecurity: true },
    { relname: "tickets", relrowsecurity: true },
  ]);
});

test("TP-04 hay exactamente cuatro políticas, todas SELECT y solo para authenticated", () => {
  const policies = query(
    `select tablename, policyname, permissive, roles::text as roles, cmd, qual, with_check
       from pg_catalog.pg_policies
      where schemaname = 'public'
      order by tablename, policyname`,
  );
  assert.deepEqual(
    policies.map((policy) => [policy.tablename, policy.policyname]),
    [
      ["categories", "categories_select_authenticated"],
      ["profiles", "profiles_select_authenticated"],
      ["ticket_events", "ticket_events_select_via_ticket"],
      ["tickets", "tickets_select_own_or_admin"],
    ],
  );
  for (const policy of policies) {
    assert.equal(policy.cmd, "SELECT", `${policy.policyname} no es SELECT`);
    assert.equal(
      policy.roles,
      "{authenticated}",
      `${policy.policyname} no es solo para authenticated`,
    );
    assert.equal(policy.permissive, "PERMISSIVE");
    assert.equal(policy.with_check, null);
  }
  const byName = new Map(
    policies.map((policy) => [String(policy.policyname), String(policy.qual)]),
  );
  assert.equal(byName.get("profiles_select_authenticated"), "true");
  assert.equal(byName.get("categories_select_authenticated"), "true");
  const tickets = String(byName.get("tickets_select_own_or_admin"));
  assert.match(tickets, /private\.is_admin\(\)/);
  assert.match(tickets, /assignee_id = \( SELECT auth\.uid\(\)/);
  const events = String(byName.get("ticket_events_select_via_ticket"));
  assert.match(events, /EXISTS/);
  assert.match(events, /tickets/);
  assert.match(events, /ticket_events\.ticket_id/);
});
