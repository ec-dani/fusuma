// Muestra de TP-01 CA-2: HTML sin escapar (SEC-11). Debe fallar con react/no-danger.
export function UnsafeBody({ html }: { html: string }) {
  return <div dangerouslySetInnerHTML={{ __html: html }} />;
}
