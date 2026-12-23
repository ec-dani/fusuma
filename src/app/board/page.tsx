import { redirect } from "next/navigation";
import { boardTotal } from "@/components/board/board-view";
import { InteractiveBoard } from "@/components/board/interactive-board";
import { moveTicket } from "@/server/actions/move-ticket";
import { getCurrentUser } from "@/server/supabase/current-user";
import { createUserClient } from "@/server/supabase/user-client";
import { getBoard } from "@/server/tickets/read/board";
import { loadBoard } from "./load-board";

// Página fina: la lógica y su prueba están en `load-board.ts` (T6-04, DD-1).
export default async function BoardPage() {
  const columns = await loadBoard({
    getCurrentUser,
    createClient: createUserClient,
    getBoard,
    redirect,
  });
  const total = boardTotal(columns);
  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-fg">
          Tablero
        </h1>
        <p className="mt-1 text-sm text-fg-muted">
          <span className="tabular-nums">{total}</span>{" "}
          {total === 1 ? "ticket asignado" : "tickets asignados"}
        </p>
      </div>
      <InteractiveBoard columns={columns} move={moveTicket} />
    </div>
  );
}
