/**
 * Cliente mínimo contra el backend del explorer.
 * Cada función devuelve el JSON tal cual llega; el formateo se hace en los componentes.
 */

const API_URL: string = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(
  /\/$/,
  '',
)

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`)
  } catch {
    throw new ApiError(
      `No se pudo contactar con el backend (${API_URL}). ¿Está arrancado?`,
      0,
    )
  }

  // Intentamos parsear siempre como JSON; si falla, dejamos el texto como mensaje.
  let body: unknown = null
  const text = await response.text()
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      body = text
    }
  }

  if (!response.ok) {
    const errorMessage =
      (body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
        ? body.error
        : null) ??
      (typeof body === 'string' ? body : null) ??
      `Error ${response.status}`
    throw new ApiError(errorMessage, response.status)
  }

  return body as T
}

/**
 * Transacción tal y como viene embebida dentro de un bloque cuando pedimos
 * `web3.eth.getBlock(id, true)` (con transacciones expandidas).
 */
export type BlockTx = {
  hash: string
  from: string
  to: string | null
  value: string
  gas?: string
  gasPrice?: string
  nonce?: string
  transactionIndex?: string
  [key: string]: unknown
}

export type BlockResponse = {
  number: string
  hash: string
  parentHash: string
  timestamp: string
  miner: string
  gasUsed: string
  gasLimit: string
  size?: string
  transactions: BlockTx[]
  [key: string]: unknown
}

export type TxResponse = {
  hash: string
  from: string
  to: string | null
  value: string
  blockNumber: string
  blockHash: string
  transactionIndex?: string
  nonce?: string
  gas?: string
  gasPrice?: string
  maxFeePerGas?: string
  maxPriorityFeePerGas?: string
  input?: string
  type?: string
  chainId?: string
  [key: string]: unknown
}

export type BalanceResponse = {
  address: string
  wei: string
  eth: string
}

export function fetchBlock(number: string): Promise<BlockResponse> {
  return request<BlockResponse>(`/getBlock/${encodeURIComponent(number)}`)
}

export function fetchTx(hash: string): Promise<TxResponse> {
  return request<TxResponse>(`/getTx/${encodeURIComponent(hash)}`)
}

export function fetchBalance(address: string): Promise<BalanceResponse> {
  return request<BalanceResponse>(`/getBalance/${encodeURIComponent(address)}`)
}
