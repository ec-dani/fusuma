/**
 * Formulario de filtros de la lista de administración (RF-21). Es un `form`
 * GET a `/admin` renderizado en servidor: los filtros viven en la URL y no
 * hace falta JavaScript de cliente (DD-2). Vista pura, sin Next ni acceso a datos. Rejilla
 * responsive con controles de al menos 40 px de alto (CHG-016).
 */
import { TICKET_STATUSES } from "../../domain/enums";
import { TICKET_STATUS_LABELS } from "../../domain/labels";
import type {
  FilterOptions,
  TicketFilters,
} from "../../server/tickets/read/types";

type Props = { options: FilterOptions; filters: TicketFilters };

type Choice = { value: string; label: string };

const LABEL = "text-xs font-medium text-fg-muted";
const SELECT =
  "h-10 w-full min-w-0 rounded-md border border-border-strong bg-surface px-3 text-sm text-fg shadow-xs focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent";
const BUTTON =
  "inline-flex min-h-10 flex-1 items-center justify-center rounded-md px-4 text-sm font-semibold transition-colors";

function Select(props: {
  id: string;
  name: string;
  label: string;
  choices: Choice[];
  selected: string | undefined;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label className={LABEL} htmlFor={props.id}>
        {props.label}
      </label>
      <select id={props.id} name={props.name} className={SELECT}>
        <option value="">Todos</option>
        {props.choices.map((choice) => (
          <option
            key={choice.value}
            value={choice.value}
            selected={choice.value === props.selected}
          >
            {choice.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function Checkbox(props: {
  id: string;
  name: string;
  label: string;
  checked: boolean | undefined;
}) {
  return (
    <div className="flex items-center gap-2.5 rounded-md border border-border-strong bg-surface pl-3 shadow-xs">
      <input
        type="checkbox"
        id={props.id}
        name={props.name}
        value="on"
        defaultChecked={props.checked === true}
        className="size-4 shrink-0 accent-accent"
      />
      <label
        className="flex min-h-10 flex-1 cursor-pointer items-center pr-3 text-sm font-medium text-fg"
        htmlFor={props.id}
      >
        {props.label}
      </label>
    </div>
  );
}

export function FilterForm({ options, filters }: Props) {
  return (
    <form
      method="get"
      action="/admin"
      aria-label="Filtros de la lista"
      className="grid grid-cols-1 items-end gap-3 rounded-xl border border-border bg-surface p-3 shadow-xs sm:grid-cols-2 sm:p-4 lg:grid-cols-6"
    >
      <Select
        id="filter-status"
        name="status"
        label="Estado"
        choices={TICKET_STATUSES.map((status) => ({
          value: status,
          label: TICKET_STATUS_LABELS[status],
        }))}
        selected={filters.status}
      />
      <Select
        id="filter-category"
        name="category"
        label="Categoría"
        choices={options.categories.map((category) => ({
          value: category.code,
          label: category.name,
        }))}
        selected={filters.categoryCode}
      />
      <Select
        id="filter-assignee"
        name="assignee"
        label="Responsable"
        choices={options.assignees.map((person) => ({
          value: person.id,
          label: person.name,
        }))}
        selected={filters.assigneeId}
      />
      <Checkbox
        id="filter-unclassified"
        name="unclassified"
        label="Sin clasificar"
        checked={filters.unclassified}
      />
      <Checkbox
        id="filter-low-confidence"
        name="lowConfidence"
        label="Baja confianza"
        checked={filters.lowConfidence}
      />
      <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
        <button
          type="submit"
          className={`${BUTTON} bg-accent text-on-accent hover:bg-accent-hover`}
        >
          Filtrar
        </button>
        <a
          href="/admin"
          className={`${BUTTON} border border-border-strong bg-surface text-fg hover:bg-surface-muted`}
        >
          Limpiar
        </a>
      </div>
    </form>
  );
}
