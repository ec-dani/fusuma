// Muestra de TP-01 CA-2: el cuerpo del correo como texto (SEC-11). No debe dar ningún error.
export function SafeBody({ body }: { body: string }) {
  return <p style={{ whiteSpace: "pre-wrap" }}>{body}</p>;
}
