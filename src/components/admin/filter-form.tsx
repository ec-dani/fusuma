/**
 * Formulario de filtros de la lista de administración (RF-21). Es un `form`
 * GET a `/admin` renderizado en servidor: los filtros viven en la URL y no
 * hace falta JavaScript de cliente (DD-2). Vista pura, sin Next ni acceso a datos.
 */
import { TICKET_STATUSES } from "../../domain/enums";
import { TICKET_STATUS_LABELS } from "../../domain/labels";
import type {
  FilterOptions,
  TicketFilters,
} from "../../server/tickets/read/types";

type Props = { options: FilterOptions; filters: TicketFilters };

type Choice = { value: string; label: string };

function Select(props: {
  id: string;
  name: string;
  label: string;
  choices: Choice[];
  selected: string | undefined;
}) {
  return (
    <div>
      <label htmlFor={props.id}>{props.label}</label>
      <select id={props.id} name={props.name}>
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
    <div>
      <input
        type="checkbox"
        id={props.id}
        name={props.name}
        value="on"
        defaultChecked={props.checked === true}
      />
      <label htmlFor={props.id}>{props.label}</label>
    </div>
  );
}

export function FilterForm({ options, filters }: Props) {
  return (
    <form method="get" action="/admin" aria-label="Filtros de la lista">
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
      <button type="submit">Filtrar</button>
      <a href="/admin">Limpiar</a>
    </form>
  );
}
