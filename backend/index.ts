import 'dotenv/config'
import express, { type Request, type Response } from 'express'
import cors from 'cors'
import { Web3 } from 'web3'

// web3 v4 devuelve BigInt; JSON.stringify no lo soporta por defecto,
// así que lo serializamos como string para poder responder con res.json().
;(BigInt.prototype as unknown as { toJSON: () => string }).toJSON =
  function () {
    return this.toString()
  }

// Algunos errores de web3 significan "no encontrado" (p.ej. Transaction not found).
// Este helper los detecta para devolver 404 en vez de 500.
function isNotFoundError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return /not\s+found/i.test(message)
}

function handleError(res: Response, error: unknown, notFoundMsg: string): void {
  if (isNotFoundError(error)) {
    res.status(404).json({ ok: false, error: notFoundMsg })
    return
  }
  const message = error instanceof Error ? error.message : 'Error desconocido'
  res.status(500).json({ ok: false, error: message })
}

const PROVIDER_URL = process.env.PROVIDER_URL?.trim() ?? ''
const PORT = Number(process.env.PORT) || 3000

// Lista de orígenes permitidos para CORS. Se puede sobreescribir por .env
// (CORS_ORIGINS="http://localhost:5173,http://127.0.0.1:5173"). Por defecto
// permitimos el dev server de Vite en sus dos formas habituales.
const CORS_ORIGINS = (process.env.CORS_ORIGINS ?? 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

if (!PROVIDER_URL) {
  console.error('PROVIDER_URL no está definida en .env. El backend no puede acceder al provider.')
  process.exit(1)
}

const web3 = new Web3(PROVIDER_URL)

const app = express()

app.use(
  cors({
    origin(origin, callback) {
      // `origin` es undefined para peticiones server-to-server o curl,
      // que no envían cabecera Origin: las dejamos pasar.
      if (!origin || CORS_ORIGINS.includes(origin)) {
        callback(null, true)
        return
      }
      // No añadimos Access-Control-Allow-Origin: el navegador bloqueará
      // la respuesta por sí mismo sin necesidad de lanzar un 500.
      console.warn(`CORS bloqueado para origen ${origin}`)
      callback(null, false)
    },
  }),
)

app.get('/', (_req: Request, res: Response) => {
  res.send('Proyecto Explorer backend funcionando')
})

app.get('/ping', (_req: Request, res: Response) => {
  res.json({ ok: true, message: 'pong' })
})

app.get('/latestBlock', async (_req: Request, res: Response) => {
  try {
    const number = await web3.eth.getBlockNumber()
    const block = await web3.eth.getBlock(number, true)
    res.json({ number: number.toString(), block })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error desconocido'
    res.status(500).json({ ok: false, error: message })
  }
})

// Bloque por número (o 'latest'), con transacciones expandidas.
app.get('/getBlock/:number', async (req: Request, res: Response) => {
  try {
    const raw = String(req.params.number)
    const isLatest = raw === 'latest'
    if (!isLatest && !/^\d+$/.test(raw)) {
      res.status(400).json({
        ok: false,
        error: 'Número de bloque inválido. Usa un entero positivo o "latest".',
      })
      return
    }

    const identifier = isLatest ? 'latest' : Number(raw)
    const block = await web3.eth.getBlock(identifier, true)
    if (!block) {
      res.status(404).json({ ok: false, error: 'Bloque no encontrado' })
      return
    }
    res.json(block)
  } catch (error) {
    handleError(res, error, 'Bloque no encontrado')
  }
})

// Transacción por hash.
app.get('/getTx/:hash', async (req: Request, res: Response) => {
  try {
    const hash = String(req.params.hash)
    if (!/^0x[a-fA-F0-9]{64}$/.test(hash)) {
      res.status(400).json({
        ok: false,
        error: 'Hash inválido. Debe tener formato 0x seguido de 64 caracteres hexadecimales.',
      })
      return
    }

    const tx = await web3.eth.getTransaction(hash)
    if (!tx) {
      res.status(404).json({ ok: false, error: 'Transacción no encontrada' })
      return
    }
    res.json(tx)
  } catch (error) {
    handleError(res, error, 'Transacción no encontrada')
  }
})

// Balance de una address (wei + conversión a ETH).
app.get('/getBalance/:address', async (req: Request, res: Response) => {
  try {
    const address = String(req.params.address)
    if (!web3.utils.isAddress(address)) {
      res.status(400).json({ ok: false, error: 'Address inválida' })
      return
    }

    const wei = await web3.eth.getBalance(address)
    const eth = web3.utils.fromWei(wei, 'ether')
    res.json({ address, wei: wei.toString(), eth })
  } catch (error) {
    handleError(res, error, 'Cuenta no encontrada')
  }
})

app.listen(PORT, async () => {
  const isInfura = PROVIDER_URL.includes('infura.io')
  const isQuickNode = PROVIDER_URL.includes('quiknode.pro')
  const providerOk =
    PROVIDER_URL.startsWith('https://') && (isInfura || isQuickNode)
  const providerName = isInfura ? 'Infura' : isQuickNode ? 'QuickNode' : ''

  console.log(`Servidor escuchando en http://localhost:${PORT}`)
  console.log(
    providerOk
      ? `PROVIDER_URL (${providerName} HTTPS) detectada`
      : 'PROVIDER_URL no reconocida (revisa .env)',
  )
  console.log(`CORS permitido para: ${CORS_ORIGINS.join(', ')}`)

  // Verificación rápida contra el provider: último bloque visto por nuestro nodo.
  // Se puede comparar con https://etherscan.io/ para confirmar que coincide.
  try {
    const latest = await web3.eth.getBlockNumber()
    console.log(`Último bloque disponible: ${latest.toString()}`)
    console.log(`  Compara en: https://etherscan.io/block/${latest.toString()}`)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Error desconocido'
    console.error(`No se pudo obtener el último bloque: ${message}`)
  }
})
