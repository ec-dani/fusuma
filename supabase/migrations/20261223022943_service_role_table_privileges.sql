-- CHG-015: privilegios de tabla de service_role (clave secreta), concedidos de forma explícita.
-- Hasta ahora se daban por supuestos los privilegios por defecto de la plataforma, que en el
-- proyecto de producción son otros (solo TRUNCATE; consulta Q10 de TP-04). Mínimo necesario:
-- tickets se lee (importar y reintentar); profiles y categories se escriben con upsert (seed).
-- ticket_events no se lee ni escribe directamente: la llenan funciones SECURITY DEFINER.
revoke truncate on public.tickets, public.profiles, public.categories from service_role;

grant select on public.tickets to service_role;

grant select, insert, update on public.profiles, public.categories to service_role;
