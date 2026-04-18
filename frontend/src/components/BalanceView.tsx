import type { BalanceResponse } from '../lib/api'
import { etherscan, formatNumber, formatWeiToEth } from '../lib/format'

type Props = { balance: BalanceResponse }

function BalanceView({ balance }: Props) {
  // El backend envía `eth` ya convertido (web3.utils.fromWei). Usamos la versión
  // propia (formatWeiToEth) sobre `wei` para garantizar el formato local
  // y la misma lógica que en bloques/tx.
  const ethFormatted = formatWeiToEth(balance.wei)

  return (
    <div className="view">
      <table className="data-table">
        <tbody>
          <tr>
            <th>Address</th>
            <td className="mono">{balance.address}</td>
          </tr>
          <tr>
            <th>Balance</th>
            <td>
              <strong>{ethFormatted}</strong>
            </td>
          </tr>
          <tr>
            <th>Wei</th>
            <td className="mono">{formatNumber(balance.wei)}</td>
          </tr>
          <tr>
            <th>Raw</th>
            <td className="mono muted">{balance.wei}</td>
          </tr>
          <tr>
            <th>Etherscan</th>
            <td>
              <a href={etherscan.address(balance.address)} target="_blank" rel="noreferrer">
                Ver address ↗
              </a>
            </td>
          </tr>
        </tbody>
      </table>

      <details className="json-details">
        <summary>Ver JSON completo</summary>
        <pre className="json-box">{JSON.stringify(balance, null, 2)}</pre>
      </details>
    </div>
  )
}

export default BalanceView
