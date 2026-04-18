/**
 * Utilidades puras para formatear datos de Ethereum.
 * El backend ya serializa todos los BigInt como strings decimales
 * (ver BigInt.prototype.toJSON en backend/index.ts), así que aquí
 * trabajamos siempre con `string`.
 */

const ONE_ETH = 10n ** 18n
const ONE_GWEI = 10n ** 9n

/**
 * "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" → "0xd8dA…6045"
 * Útil para tablas donde el hash completo ocuparía demasiado.
 */
export function shortenHex(hex: string, prefix = 6, suffix = 4): string {
  if (!hex) return ''
  if (hex.length <= prefix + suffix + 2) return hex
  return `${hex.slice(0, prefix)}…${hex.slice(-suffix)}`
}

/**
 * "12345678" → "12.345.678" (separadores de millares en es-ES).
 */
export function formatNumber(value: string | number | bigint): string {
  if (typeof value === 'bigint') return value.toLocaleString('es-ES')
  const n = typeof value === 'string' ? Number(value) : value
  if (!Number.isFinite(n)) return String(value)
  return n.toLocaleString('es-ES')
}

/**
 * wei (string decimal) → "1.234567 ETH" usando BigInt para no perder
 * precisión. Por defecto muestra hasta 6 decimales (suficiente para
 * tutorial) y recorta los ceros finales sobrantes.
 */
export function formatWeiToEth(weiStr: string, maxDecimals = 6): string {
  if (!weiStr) return '0 ETH'
  let wei: bigint
  try {
    wei = BigInt(weiStr)
  } catch {
    return `${weiStr} wei`
  }

  const whole = wei / ONE_ETH
  const remainder = wei % ONE_ETH
  const decimalsFull = remainder.toString().padStart(18, '0')
  const decimalsTrimmed = decimalsFull.slice(0, maxDecimals).replace(/0+$/, '')

  const wholeFmt = whole.toLocaleString('es-ES')
  return decimalsTrimmed ? `${wholeFmt},${decimalsTrimmed} ETH` : `${wholeFmt} ETH`
}

/**
 * wei (string decimal) → "20,5 gwei" (gwei = 1e9 wei, habitual para gas prices).
 */
export function formatGwei(weiStr: string): string {
  if (!weiStr) return '0 gwei'
  let wei: bigint
  try {
    wei = BigInt(weiStr)
  } catch {
    return `${weiStr} wei`
  }
  const whole = wei / ONE_GWEI
  const remainder = wei % ONE_GWEI
  const decimalsFull = remainder.toString().padStart(9, '0')
  const decimalsTrimmed = decimalsFull.slice(0, 3).replace(/0+$/, '')
  const wholeFmt = whole.toLocaleString('es-ES')
  return decimalsTrimmed ? `${wholeFmt},${decimalsTrimmed} gwei` : `${wholeFmt} gwei`
}

/**
 * Unix timestamp en segundos (string) → fecha ISO legible + "hace X".
 * Ejemplo: "1705000000" → "11/01/2024, 19:46:40 (hace 2 años)"
 */
export function formatTimestamp(unixSecondsStr: string): string {
  if (!unixSecondsStr) return ''
  const seconds = Number(unixSecondsStr)
  if (!Number.isFinite(seconds)) return unixSecondsStr
  const date = new Date(seconds * 1000)
  const absolute = date.toLocaleString('es-ES', {
    dateStyle: 'short',
    timeStyle: 'medium',
  })
  return `${absolute} (${relativeTimeFromNow(date)})`
}

/**
 * "hace 3 minutos", "hace 2 días", etc. No usamos Intl.RelativeTimeFormat
 * para evitar tener que elegir la unidad manualmente: lo hacemos a mano.
 */
export function relativeTimeFromNow(date: Date): string {
  const seconds = Math.round((Date.now() - date.getTime()) / 1000)
  const absSeconds = Math.abs(seconds)
  const direction = seconds >= 0 ? 'hace' : 'en'

  const UNITS: Array<[number, string, string]> = [
    [60, 'segundo', 'segundos'],
    [60, 'minuto', 'minutos'],
    [24, 'hora', 'horas'],
    [30, 'día', 'días'],
    [12, 'mes', 'meses'],
    [Number.POSITIVE_INFINITY, 'año', 'años'],
  ]

  let amount = absSeconds
  for (const [factor, singular, plural] of UNITS) {
    if (amount < factor) {
      const rounded = Math.max(1, Math.round(amount))
      return `${direction} ${rounded} ${rounded === 1 ? singular : plural}`
    }
    amount = amount / factor
  }
  return ''
}

/**
 * Calcula el % de gas usado sobre el límite, con 2 decimales.
 * "12345678" / "30000000" → "41.15%"
 */
export function gasUsagePercent(usedStr: string, limitStr: string): string {
  try {
    const used = BigInt(usedStr)
    const limit = BigInt(limitStr)
    if (limit === 0n) return '—'
    // Multiplicamos x10000 antes de dividir para conservar 2 decimales.
    const pct = (used * 10_000n) / limit
    const int = pct / 100n
    const dec = (pct % 100n).toString().padStart(2, '0')
    return `${int}.${dec}%`
  } catch {
    return '—'
  }
}

/**
 * URL a Etherscan (mainnet) para cada tipo de recurso.
 */
export const etherscan = {
  block: (n: string) => `https://etherscan.io/block/${n}`,
  tx: (h: string) => `https://etherscan.io/tx/${h}`,
  address: (a: string) => `https://etherscan.io/address/${a}`,
}
