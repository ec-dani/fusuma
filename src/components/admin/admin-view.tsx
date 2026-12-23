/**
 * Vista de `/admin`: cabecera con «Nuevo ticket», resumen (KPI y tabla), hueco de importación
 * (T6-11), filtros y lista (RF-20 a RF-22, CHG-016). Vista pura sobre los datos ya cargados; el
 * hueco se rellena desde la página.
 */
import type { ReactNode } from "react";
import type { AdminData } from "../../app/admin/load-admin";
import { Notice } from "../notice";
import { FilterForm } from "./filter-form";
import { SummaryKpis } from "./summary-kpis";
import { SummaryTable } from "./summary-table";
import { TicketTable } from "./ticket-table";

type Props = { data: AdminData; importSlot?: ReactNode };

export function AdminView({ data, importSlot }: Props) {
  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-fg">
            Administración
          </h1>
          <p className="mt-1 text-sm text-fg-muted">
            Resumen por responsable y estado, y lista de todos los tickets.
          </p>
        </div>
        <a
          href="/admin/tickets/new"
          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md bg-accent px-4 text-sm font-semibold text-on-accent shadow-xs transition-colors before:text-base before:leading-none before:content-['+'] hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Nuevo ticket
        </a>
      </div>
      <section aria-label="Resumen" className="flex flex-col gap-3">
        <SummaryKpis table={data.summary} />
        <SummaryTable table={data.summary} />
      </section>
      {importSlot}
      <section aria-label="Lista de tickets" className="flex flex-col gap-3">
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
