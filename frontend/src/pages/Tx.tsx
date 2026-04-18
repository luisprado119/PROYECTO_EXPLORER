import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchTx } from '../lib/api'
import TxView from '../components/TxView'
import StateMessage from '../components/StateMessage'

function Tx() {
  const { hash = '' } = useParams<{ hash: string }>()

  const { data, error, isLoading } = useQuery({
    queryKey: ['tx', hash],
    queryFn: () => fetchTx(hash),
    enabled: Boolean(hash),
  })

  return (
    <section>
      <h2>Transacción</h2>
      <p>
        Consulta: <code>{hash}</code>
      </p>
      {isLoading && <StateMessage kind="loading" />}
      {error && <StateMessage kind="error">{error.message}</StateMessage>}
      {data && <TxView tx={data} />}
    </section>
  )
}

export default Tx
