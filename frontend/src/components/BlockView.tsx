import { Link } from 'react-router-dom'
import type { BlockResponse, BlockTx } from '../lib/api'
import {
  etherscan,
  formatNumber,
  formatTimestamp,
  formatWeiToEth,
  gasUsagePercent,
  shortenHex,
} from '../lib/format'

type Props = { block: BlockResponse }

const TX_PREVIEW_LIMIT = 10

function BlockView({ block }: Props) {
  const txCount = block.transactions?.length ?? 0
  const preview = (block.transactions ?? []).slice(0, TX_PREVIEW_LIMIT)
  const remaining = Math.max(0, txCount - preview.length)

  return (
    <div className="view">
      <table className="data-table">
        <tbody>
          <tr>
            <th>Número</th>
            <td>#{formatNumber(block.number)}</td>
          </tr>
          <tr>
            <th>Hash</th>
            <td className="mono">{block.hash}</td>
          </tr>
          <tr>
            <th>Padre</th>
            <td className="mono">{block.parentHash}</td>
          </tr>
          <tr>
            <th>Timestamp</th>
            <td>{formatTimestamp(block.timestamp)}</td>
          </tr>
          <tr>
            <th>Miner</th>
            <td>
              <Link to={`/balance/${block.miner}`} className="link-mono">
                {block.miner}
              </Link>
            </td>
          </tr>
          <tr>
            <th>Gas usado</th>
            <td>
              {formatNumber(block.gasUsed)} / {formatNumber(block.gasLimit)}{' '}
              <span className="muted">({gasUsagePercent(block.gasUsed, block.gasLimit)})</span>
            </td>
          </tr>
          {block.size && (
            <tr>
              <th>Tamaño</th>
              <td>{formatNumber(block.size)} bytes</td>
            </tr>
          )}
          <tr>
            <th>Transacciones</th>
            <td>{formatNumber(txCount)}</td>
          </tr>
          <tr>
            <th>Etherscan</th>
            <td>
              <a href={etherscan.block(block.number)} target="_blank" rel="noreferrer">
                Ver bloque ↗
              </a>
            </td>
          </tr>
        </tbody>
      </table>

      {preview.length > 0 && (
        <div className="tx-preview">
          <h3>Transacciones (primeras {preview.length})</h3>
          <ul className="tx-list">
            {preview.map((tx) => (
              <TxRow key={tx.hash} tx={tx} />
            ))}
          </ul>
          {remaining > 0 && (
            <p className="muted">… y {formatNumber(remaining)} transacciones más.</p>
          )}
        </div>
      )}

      <details className="json-details">
        <summary>Ver JSON completo</summary>
        <pre className="json-box">{JSON.stringify(block, null, 2)}</pre>
      </details>
    </div>
  )
}

function TxRow({ tx }: { tx: BlockTx }) {
  return (
    <li>
      <Link to={`/tx/${tx.hash}`} className="link-mono">
        {shortenHex(tx.hash, 10, 8)}
      </Link>
      <span className="muted"> · de </span>
      <Link to={`/balance/${tx.from}`} className="link-mono">
        {shortenHex(tx.from)}
      </Link>
      <span className="muted"> → </span>
      {tx.to ? (
        <Link to={`/balance/${tx.to}`} className="link-mono">
          {shortenHex(tx.to)}
        </Link>
      ) : (
        <span className="muted mono">— (creación)</span>
      )}
      <span className="muted"> · </span>
      <strong>{formatWeiToEth(tx.value)}</strong>
    </li>
  )
}

export default BlockView
