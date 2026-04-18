import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './Layout'
import Home from './pages/Home'
import Bloque from './pages/Bloque'
import Tx from './pages/Tx'
import Balance from './pages/Balance'
import NotFound from './pages/NotFound'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="/block/:number" element={<Bloque />} />
          <Route path="/tx/:hash" element={<Tx />} />
          <Route path="/balance/:address" element={<Balance />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
