import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchBalance } from '../lib/api'
import BalanceView from '../components/BalanceView'
import StateMessage from '../components/StateMessage'

function Balance() {
  const { address = '' } = useParams<{ address: string }>()

  const { data, error, isLoading } = useQuery({
    queryKey: ['balance', address],
    queryFn: () => fetchBalance(address),
    enabled: Boolean(address),
  })

  return (
    <section>
      <h2>Balance</h2>
      <p>
        Consulta: <code>{address}</code>
      </p>
      {isLoading && <StateMessage kind="loading" />}
      {error && <StateMessage kind="error">{error.message}</StateMessage>}
      {data && <BalanceView balance={data} />}
    </section>
  )
}

export default Balance
