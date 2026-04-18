# Proyecto Explorer

> **Estado del proyecto: Finalizado.** Las 10 fases del plan están completadas. Consulta la [conclusión](./docs/99-conclusion.md) para el recap completo.

Explorador de la cadena de bloques de Ethereum. Un **frontend en React + TypeScript** consume un **backend en Node.js + Express**, que a su vez accede a Ethereum a través de un **provider externo** (Infura) usando la librería **web3**.

| Campo | Valor |
|---|---|
| Alumno | Luis Prado |
| Academia | [Code Crypto](https://codecrypto.acade) |
| Profesor | Jose Viejo |

---

## Esquema del proceso

![Esquema del proceso](assets/images/esquema-proceso.png)

> Desde un formulario realizado en React accedemos a una API en Node.js que accede a un provider de Ethereum.

```
REACT WEB  ──►  NODE.JS  ──►  PROVIDER  ──►  ETHEREUM
```

---

## Objetivos

1. Explorar la cadena de bloques de Ethereum.
2. Aprender a usar un provider externo.
3. Usar la API **web3** para acceder a la información.
4. Usar una aplicación **React** para interactuar.
5. Hacer una **API Node.js** que interactuará con el provider.
6. Al provider le pediremos:
   - Un **bloque** con sus transacciones.
   - Una **transacción**.
   - El **saldo** de una cuenta.

---

## Stack

- **Frontend:** React 19 + TypeScript + Vite
- **Backend:** Node.js + Express
- **Blockchain:** Ethereum (mainnet)
- **Provider:** [Infura](https://infura.io/) (o [QuickNode](https://www.quicknode.com/) como alternativa)
- **Explorador externo para verificar datos:** [Etherscan](https://etherscan.io/)
- **Librería Web3:** `web3`
- **Routing cliente:** React Router
- **Fetching cliente:** React Query

---

## Capturas del explorer funcionando

Estas son pruebas reales del explorer contra **Ethereum mainnet**, corriendo en `localhost:5173` (frontend) + `localhost:3000` (backend con Infura).

### Home — punto de entrada

![Home del explorer](assets/images/proyecto-final.png)

> Cabecera con formulario de búsqueda, mini-guía de uso y enlaces de ejemplo a `/block/latest`, a un bloque histórico y al balance de Vitalik.

### Bloque — `/block/latest`

![Vista de bloque formateada](assets/images/bloque.png)

> Datos del bloque **#24.904.153** obtenidos del provider: número, hash, padre, timestamp relativo ("hace 6 segundos"), miner, gas usado con porcentaje, tamaño y lista de las primeras 10 transacciones. Miner y cada tx son enlaces internos a la vista correspondiente.

### Transacción — `/tx/0x…`

![Vista de transacción formateada](assets/images/transaccion.png)

> Detalle de una transacción con **value en ETH + wei**, gas price y priority fee en gwei, posición dentro del bloque y enlaces internos a su **bloque** (`#24.904.160`) y a las cuentas **Desde** / **Hacia**.

### Balance — `/balance/0x…`

![Vista de balance formateada](assets/images/balance.png)

> Saldo de la cuenta de Vitalik Buterin: **1,32931 ETH**, con conversión manual desde wei usando `BigInt` para no perder precisión, y enlace a Etherscan para verificar.

---

## Estructura del proyecto

```
PROYECTO_EXPLORER/
├── .vscode/              # Recomendaciones de extensiones (REST Client)
├── assets/
│   └── images/           # Imágenes y diagramas compartidos
├── backend/              # API Node.js + Express (TypeScript)
│   └── requests.http     # Peticiones listas para REST Client
├── docs/                 # Bitácora paso a paso del proyecto
├── frontend/             # App React + TypeScript + Vite
└── README.md
```

---

## Cómo arrancar el proyecto

### Frontend

```bash
cd frontend
yarn
yarn dev
```

La aplicación quedará disponible en `http://localhost:5173`.

Opcional: copia `frontend/.env.example` a `frontend/.env` si quieres apuntar a un backend distinto al de `http://localhost:3000`. La variable es `VITE_API_URL`.

### Backend

```bash
cd backend
yarn
```

Configura Infura en `backend/.env` (copia de plantilla en `backend/.env.example`): variable `PROVIDER_URL` con la URL HTTPS de **Ethereum Mainnet**. El fichero `.env` no se versiona.

```bash
yarn dev          # desarrollo con recarga automática
# o bien
yarn start        # ejecución simple
```

El backend escucha en `http://localhost:3000` (o el `PORT` definido en `.env`).

---

## Documentación del proceso

La bitácora completa, paso a paso, con comandos, paquetes, código y capturas está en la carpeta [`docs/`](./docs/README.md).

| # | Fase | Documento | Estado |
|---|---|---|---|
| 01 | Setup del frontend (Vite + React + TS) | [`docs/01-setup-frontend.md`](./docs/01-setup-frontend.md) | Completado |
| 02 | Creación del backend con Express | [`docs/02-backend-express.md`](./docs/02-backend-express.md) | Completado |
| 03 | Alta en el provider (Infura / QuickNode) | [`docs/03-infura.md`](./docs/03-infura.md) | Completado |
| 04 | Rutas del backend con web3 | [`docs/04-rutas-web3.md`](./docs/04-rutas-web3.md) | Completado |
| 05 | Router en el frontend | [`docs/05-frontend-router.md`](./docs/05-frontend-router.md) | Completado |
| 06 | Formulario de búsqueda | [`docs/06-formulario.md`](./docs/06-formulario.md) | Completado |
| 07 | React Query + CORS | [`docs/07-react-query-cors.md`](./docs/07-react-query-cors.md) | Completado |
| 08 | Componentes Balance / Tx / Bloque | [`docs/08-componentes.md`](./docs/08-componentes.md) | Completado |
| 09 | Formateo de datos | [`docs/09-formateo-datos.md`](./docs/09-formateo-datos.md) | Completado |
| 10 | Enlaces entre vistas | [`docs/10-enlaces-vistas.md`](./docs/10-enlaces-vistas.md) | Completado |
| 99 | Conclusión | [`docs/99-conclusion.md`](./docs/99-conclusion.md) | Completado |
