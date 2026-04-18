import type { ReactNode } from 'react'

type Props =
  | { kind: 'loading'; children?: ReactNode }
  | { kind: 'error'; children: ReactNode }

/**
 * Mensaje de estado reutilizable: "Cargando…" o "Error: …".
 * Se usa desde las páginas mientras la query está en curso o ha fallado.
 */
function StateMessage(props: Props) {
  if (props.kind === 'loading') {
    return <p className="state state-loading">{props.children ?? 'Cargando…'}</p>
  }
  return (
    <div className="state state-error" role="alert">
      <strong>Error: </strong>
      {props.children}
    </div>
  )
}

export default StateMessage
