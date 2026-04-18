import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { detectQuery } from '../lib/detectQuery'

function Header() {
  const navigate = useNavigate()
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = detectQuery(value)

    if (result.kind === 'invalid') {
      setError(result.reason)
      return
    }

    setError(null)
    setValue('')
    navigate(result.path)
  }

  return (
    <header className="app-header">
      <div className="app-header-row">
        <Link to="/" className="app-brand">
          Proyecto Explorer
        </Link>

        <form className="app-search-form" onSubmit={handleSubmit} noValidate>
          <input
            type="text"
            className="app-search"
            placeholder="Bloque (nº o 'latest'), tx (0x…64) o address (0x…40)"
            aria-label="Buscar bloque, tx o address"
            aria-invalid={error ? true : undefined}
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              if (error) setError(null)
            }}
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="app-search-btn">
            Buscar
          </button>
        </form>
      </div>

      {error && (
        <p className="app-search-error" role="alert">
          {error}
        </p>
      )}
    </header>
  )
}

export default Header
