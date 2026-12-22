/**
 * Vista de `/admin`: resumen, hueco de importación (T6-11), filtros y lista (RF-20 a RF-22).
 * Vista pura sobre los datos ya cargados; el hueco se rellena desde la página.
 */
import type { ReactNode } from "react";
import type { AdminData } from "../../app/admin/load-admin";
import { Notice } from "../notice";
import { FilterForm } from "./filter-form";
import { SummaryTable } from "./summary-table";
import { TicketTable } from "./ticket-table";

type Props = { data: AdminData; importSlot?: ReactNode };

export function AdminView({ data, importSlot }: Props) {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Administración</h1>
      <p>
        <a
          href="/admin/tickets/new"
          className="underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          Nuevo ticket
        </a>
      </p>
      <section aria-label="Resumen">
        <SummaryTable table={data.summary} />
      </section>
      {importSlot}
      <section aria-label="Lista de tickets">
        <FilterForm options={data.options} filters={data.filters} />
        {data.ignored.length > 0 && (
          <Notice kind="info">
            Se han ignorado filtros no válidos: {data.ignored.join(", ")}.
          </Notice>
        )}
        {data.unclassifiedConflict && (
          <Notice kind="info">
            Los tickets sin clasificar aún no tienen estado, categoría,
            responsable ni confianza, así que esta combinación de filtros no
            devuelve resultados.
          </Notice>
        )}
        <TicketTable items={data.items} />
      </section>
    </div>
  );
}
