"use client";

// Asa de arrastre de la tarjeta (CHG-016, TP-25). Es lo único de la tarjeta que inicia el
// arrastre y lo único con `touch-none`: así el resto de la tarjeta deja desplazar la página en
// móvil y el enlace y «Mover a…» siguen respondiendo al clic. La tarjeta arrastrable le pasa por
// contexto los manejadores de @dnd-kit; sin ese contexto (tablero de solo lectura) no se pinta.
import {
  createContext,
  useContext,
  type ButtonHTMLAttributes,
  type Ref,
} from "react";

export type DragHandleBinding = {
  ref: Ref<HTMLButtonElement>;
  props: ButtonHTMLAttributes<HTMLButtonElement>;
  disabled: boolean;
};

export const DragHandleContext = createContext<DragHandleBinding | null>(null);

export function DragHandleView({
  ticketId,
  subject,
  disabled,
  handleRef,
  ...props
}: {
  ticketId: string;
  subject: string;
  disabled: boolean;
  handleRef?: Ref<HTMLButtonElement>;
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      ref={handleRef}
      type="button"
      data-drag-handle={ticketId}
      aria-label={`Arrastrar «${subject}»`}
      disabled={disabled}
      className="inline-flex size-10 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-fg-subtle transition-colors hover:bg-surface-muted hover:text-fg active:cursor-grabbing disabled:cursor-not-allowed disabled:opacity-50 md:size-8"
    >
      <svg
        viewBox="0 0 20 20"
        aria-hidden="true"
        focusable="false"
        className="size-4"
        fill="currentColor"
      >
        <circle cx="7" cy="5" r="1.5" />
        <circle cx="13" cy="5" r="1.5" />
        <circle cx="7" cy="10" r="1.5" />
        <circle cx="13" cy="10" r="1.5" />
        <circle cx="7" cy="15" r="1.5" />
        <circle cx="13" cy="15" r="1.5" />
      </svg>
    </button>
  );
}

export function DragHandle({
  ticketId,
  subject,
}: {
  ticketId: string;
  subject: string;
}) {
  const binding = useContext(DragHandleContext);
  if (!binding) return null;
  return (
    <DragHandleView
      {...binding.props}
      ticketId={ticketId}
      subject={subject}
      disabled={binding.disabled}
      handleRef={binding.ref}
    />
  );
}
