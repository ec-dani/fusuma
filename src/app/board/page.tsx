import { redirect } from "next/navigation";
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
  return (
    <div>
      <h1 className="text-2xl font-semibold">Tablero</h1>
      <InteractiveBoard columns={columns} move={moveTicket} />
    </div>
  );
}
