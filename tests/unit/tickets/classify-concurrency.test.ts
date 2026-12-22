import { expect, it } from "vitest";
import { classifyTickets } from "../../../src/server/tickets/classify-tickets";
import { classifierFrom, fakeDb, success, ticket } from "./doubles";

// Deja correr las promesas pendientes sin esperar tiempo real.
async function flush() {
  for (let i = 0; i < 20; i += 1) await Promise.resolve();
}

it("TP-06 el servicio nunca supera la concurrencia y llega a ella", async () => {
  const { db } = fakeDb();
  const waiting: Array<() => void> = [];
  let inFlight = 0;
  let peak = 0;
  const { classifier } = classifierFrom(async () => {
    inFlight += 1;
    peak = Math.max(peak, inFlight);
    await new Promise<void>((resolve) => waiting.push(resolve));
    inFlight -= 1;
    return success();
  });
  const tickets = Array.from({ length: 7 }, (_, i) => ticket(`t${i}`));

  let finished = false;
  const run = classifyTickets({ db, classifier, concurrency: 3 }, tickets).then(
    (report) => {
      finished = true;
      return report;
    },
  );

  await flush();
  expect(inFlight).toBe(3);

  for (let guard = 0; !finished && guard < 50; guard += 1) {
    waiting.shift()?.();
    await flush();
    expect(inFlight).toBeLessThanOrEqual(3);
  }

  const report = await run;
  expect(peak).toBe(3);
  expect(report.classified).toBe(7);
});
