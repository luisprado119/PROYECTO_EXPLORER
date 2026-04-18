import { Link } from 'react-router-dom'
import type { TxResponse } from '../lib/api'
import {
  etherscan,
  formatGwei,
  formatNumber,
  formatWeiToEth,
  shortenHex,
} from '../lib/format'

type Props = { tx: TxResponse }

function TxView({ tx }: Props) {
  const isContractCreation = tx.to === null || tx.to === undefined
  const effectiveGasPrice = tx.gasPrice ?? tx.maxFeePerGas

  return (
    <div className="view">
      <table className="data-table">
        <tbody>
          <tr>
            <th>Hash</th>
            <td className="mono">{tx.hash}</td>
          </tr>
          <tr>
            <th>Bloque</th>
            <td>
              <Link to={`/block/${tx.blockNumber}`} className="link-mono">
                #{formatNumber(tx.blockNumber)}
              </Link>{' '}
              <span className="muted mono">· {shortenHex(tx.blockHash)}</span>
            </td>
          </tr>
          <tr>
            <th>Desde</th>
            <td>
              <Link to={`/balance/${tx.from}`} className="link-mono">
                {tx.from}
              </Link>
            </td>
          </tr>
          <tr>
            <th>Hacia</th>
            <td>
              {isContractCreation ? (
                <span className="muted">— (creación de contrato)</span>
              ) : (
                <Link to={`/balance/${tx.to}`} className="link-mono">
                  {tx.to}
                </Link>
              )}
            </td>
          </tr>
          <tr>
            <th>Valor</th>
            <td>
              <strong>{formatWeiToEth(tx.value)}</strong>{' '}
              <span className="muted">({tx.value} wei)</span>
            </td>
          </tr>
          {tx.nonce !== undefined && (
            <tr>
              <th>Nonce</th>
              <td>{formatNumber(tx.nonce)}</td>
            </tr>
          )}
          {tx.gas !== undefined && (
            <tr>
              <th>Gas límite</th>
              <td>{formatNumber(tx.gas)}</td>
            </tr>
          )}
          {effectiveGasPrice !== undefined && (
            <tr>
              <th>Gas price</th>
              <td>{formatGwei(effectiveGasPrice)}</td>
            </tr>
          )}
          {tx.maxPriorityFeePerGas !== undefined && (
            <tr>
              <th>Priority fee</th>
              <td>{formatGwei(tx.maxPriorityFeePerGas)}</td>
            </tr>
          )}
          {tx.chainId !== undefined && (
            <tr>
              <th>Chain ID</th>
              <td>{tx.chainId}</td>
            </tr>
          )}
          {tx.transactionIndex !== undefined && (
            <tr>
              <th>Posición</th>
              <td>{tx.transactionIndex} dentro del bloque</td>
            </tr>
          )}
          <tr>
            <th>Etherscan</th>
            <td>
              <a href={etherscan.tx(tx.hash)} target="_blank" rel="noreferrer">
                Ver transacción ↗
              </a>
            </td>
          </tr>
        </tbody>
      </table>

      <details className="json-details">
        <summary>Ver JSON completo</summary>
        <pre className="json-box">{JSON.stringify(tx, null, 2)}</pre>
      </details>
    </div>
  )
}

export default TxView
