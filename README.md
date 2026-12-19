# 🏦 Account Management · el día de una cuenta bancaria

Una API y una pantalla para llevar **el día de una cuenta bancaria**: se abre con un saldo inicial, recibe abonos y
cargos, y se cierra solo cuando el saldo que informa el banco cuadra al centavo con el calculado.

> 💡 Un día abierto con S/ 1,000.00 que recibe un abono de 250.00 y un cargo de 100.00 debe cerrar en
> **S/ 1,150.00**. Si el banco informa otra cifra, el día sigue abierto y la API te dice cuánto falta o sobra.

## 🗂️ Qué hay en este repositorio

| Carpeta | Qué es | Tecnologías |
|---|---|---|
| [`backend/`](backend) | API REST del día de una cuenta | NestJS · TypeScript · Clean Architecture · DDD · Jest |
| [`frontend/`](frontend) | Pantalla para ver y registrar movimientos | React · Vite · TypeScript · shadcn/ui · Tailwind CSS · Vitest |

Son dos proyectos independientes, cada uno con sus dependencias y sus comandos, que conviven en el mismo repositorio.

```mermaid
flowchart LR
    U([👤 Usuario]) --> P[Pantalla React<br/>localhost:5173]
    P -- "proxy de Vite /v1" --> A[API NestJS<br/>localhost:3000]
    A --> C[Casos de uso]
    C --> D[Dominio<br/>AccountDay · Money]
    C --> R[(Repositorio<br/>en memoria)]
```

## 🚀 Pruébalo en tres pasos

Necesitas **Node.js 22.22 o superior** y **pnpm**. No hace falta Docker ni base de datos.

**1. Inicia la API** en una terminal:

```sh
cd backend
pnpm install --frozen-lockfile
pnpm build && pnpm start
```

**2. Abre el día de ejemplo** en otra terminal. Los datos viven en memoria, así que repite este paso cada vez que
reinicies la API:

```sh
curl -i http://localhost:3000/v1/account-days \
  -H 'Content-Type: application/json' \
  -d '{"accountNumber":"104020010","date":"2026-11-16","openingBalanceInCents":100000,"currency":"PEN"}'
```

**3. Inicia la pantalla:**

```sh
cd frontend
pnpm install --frozen-lockfile
pnpm dev
```

Abre <http://localhost:5173>, registra un abono de 250 y un cargo de 100, y mira cómo el saldo calculado llega a
**S/ 1,150.00**. 🎉

## 🔌 La API en un vistazo

Todas las rutas están versionadas en `/v1/account-days`, y el dinero siempre viaja en **centavos enteros**.

| Método | Ruta | Qué hace | Respuesta |
|---|---|---|---|
| `POST` | `/v1/account-days` | Abre el día de una cuenta | `201` |
| `GET` | `/v1/account-days/{cuenta}/{fecha}` | Lee el día con sus movimientos y su saldo calculado | `200` |
| `POST` | `/v1/account-days/{cuenta}/{fecha}/movements` | Registra un abono (`CREDIT`) o un cargo (`DEBIT`) | `201` |
| `POST` | `/v1/account-days/{cuenta}/{fecha}/closings` | Cierra el día si el saldo del banco cuadra | `201` |

Por ejemplo, para cerrar el día de ejemplo:

```sh
curl -i http://localhost:3000/v1/account-days/104020010/2026-11-16/closings \
  -H 'Content-Type: application/json' \
  -d '{"closingBalanceInCents":115000,"currency":"PEN"}'
```

Un error de negocio responde `400` con la forma `{ "error": { "code", "message", "details" } }`, y un cuerpo mal
escrito responde `422`. Si el saldo no cuadra, recibes `BALANCE_MISMATCH` con el detalle de cuánto le falta o le sobra
al banco.

## 🧪 Pruebas y verificación

| Proyecto | Comandos | Qué cubre |
|---|---|---|
| `backend/` | `pnpm lint` · `pnpm build` · `pnpm test:unit` | Dominio, casos de uso y controladores (36 pruebas) |
| `frontend/` | `pnpm test` · `pnpm build` | Conversión de soles a centavos, validación, cliente HTTP y estados de la pantalla (33 pruebas) |

## 🧭 Algunas decisiones que vale la pena conocer

- **El dominio decide.** Las reglas del cierre viven en el agregado `AccountDay`; los casos de uso solo leen, le
  preguntan al dominio y guardan.
- **Dinero sin decimales.** `Money` trabaja en centavos enteros de una sola moneda. En la pantalla, los soles que
  escribe el usuario se convierten a centavos como texto, sin redondeos de punto flotante.
- **La pantalla no duplica movimientos.** Si se pierde la respuesta de un registro, el formulario se bloquea y solo
  ofrece volver a leer la cuenta, porque no hay forma de saber si el movimiento se guardó.
- **Lógica independiente de React.** La validación, la conversión del dinero y la coordinación de las peticiones son
  TypeScript puro; los componentes solo muestran o guardan estado.

## 📚 Para saber más

- [`backend/NOTA.md`](backend/NOTA.md): las decisiones, los supuestos y lo que quedó fuera.
- [`backend/AGENTS.md`](backend/AGENTS.md): las reglas del proyecto.
- [`backend/docs/domain.md`](backend/docs/domain.md): el modelo del dominio.
- [`frontend/README.md`](frontend/README.md): detalles de la pantalla y sus componentes.

---

Hecho con ☕ y mucha atención a los centavos.
