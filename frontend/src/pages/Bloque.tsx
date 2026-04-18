import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { fetchBlock } from '../lib/api'
import BlockView from '../components/BlockView'
import StateMessage from '../components/StateMessage'

function Bloque() {
  const { number = '' } = useParams<{ number: string }>()

  const { data, error, isLoading } = useQuery({
    queryKey: ['block', number],
    queryFn: () => fetchBlock(number),
    enabled: Boolean(number),
  })

  return (
    <section>
      <h2>Bloque</h2>
      <p>
        Consulta: <code>{number}</code>
      </p>
      {isLoading && <StateMessage kind="loading" />}
      {error && <StateMessage kind="error">{error.message}</StateMessage>}
      {data && <BlockView block={data} />}
    </section>
  )
}

export default Bloque
