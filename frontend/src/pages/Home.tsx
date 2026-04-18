import { Link } from 'react-router-dom'

function Home() {
  return (
    <section>
      <h2>Bienvenido</h2>
      <p>
        Este es un explorador mínimo de Ethereum mainnet. Puedes buscar{' '}
        <strong>bloques</strong>, <strong>transacciones</strong> y{' '}
        <strong>balances</strong> desde la caja del header. Desde un bloque podrás
        saltar a cada una de sus transacciones, y desde una transacción a los
        balances de sus cuentas <code>from</code> / <code>to</code>.
      </p>

      <h3>Prueba rápida</h3>
      <p>El flujo recomendado para ver el explorer funcionando en 10 segundos:</p>
      <ol>
        <li>
          <Link to="/block/latest">Abrir el último bloque</Link> — mira el número, gas
          usado y su lista de transacciones.
        </li>
        <li>Desde esa lista, haz clic en el hash de cualquier transacción.</li>
        <li>
          En la vista de la transacción, haz clic en <code>Desde</code> o{' '}
          <code>Hacia</code> para ver el balance de esa cuenta.
        </li>
      </ol>

      <h3>Enlaces de ejemplo</h3>
      <ul>
        <li>
          <Link to="/block/latest">/block/latest</Link> — último bloque disponible.
        </li>
        <li>
          <Link to="/block/18000000">/block/18000000</Link> — un bloque histórico.
        </li>
        <li>
          <Link to="/balance/0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045">
            /balance/0xd8dA…96045
          </Link>{' '}
          — cuenta de Vitalik Buterin.
        </li>
      </ul>
    </section>
  )
}

export default Home
