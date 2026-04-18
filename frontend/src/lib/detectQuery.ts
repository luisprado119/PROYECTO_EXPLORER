export type DetectedQuery =
  | { kind: 'block'; path: `/block/${string}` }
  | { kind: 'tx'; path: `/tx/${string}` }
  | { kind: 'balance'; path: `/balance/${string}` }
  | { kind: 'invalid'; reason: string }

const BLOCK_NUMBER_RE = /^\d+$/
const TX_HASH_RE = /^0x[a-fA-F0-9]{64}$/
const ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/

/**
 * Clasifica un input del usuario en una de las rutas del explorer.
 *
 * Reglas:
 * - "latest" o entero positivo → bloque.
 * - 0x + 64 hex → transacción.
 * - 0x + 40 hex → address (balance).
 * - Cualquier otra cosa → inválido, con motivo.
 */
export function detectQuery(raw: string): DetectedQuery {
  const value = raw.trim()

  if (!value) {
    return { kind: 'invalid', reason: 'Escribe un bloque, tx o address.' }
  }

  if (value.toLowerCase() === 'latest') {
    return { kind: 'block', path: '/block/latest' }
  }

  if (BLOCK_NUMBER_RE.test(value)) {
    return { kind: 'block', path: `/block/${value}` }
  }

  if (TX_HASH_RE.test(value)) {
    return { kind: 'tx', path: `/tx/${value}` }
  }

  if (ADDRESS_RE.test(value)) {
    return { kind: 'balance', path: `/balance/${value}` }
  }

  if (value.startsWith('0x')) {
    return {
      kind: 'invalid',
      reason:
        'Formato hexadecimal inválido. Usa 0x + 40 caracteres (address) o 0x + 64 caracteres (tx).',
    }
  }

  return {
    kind: 'invalid',
    reason: 'No parece un bloque, tx ni address. Prueba con un número o un 0x...',
  }
}
