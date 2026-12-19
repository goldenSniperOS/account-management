# Movimientos de la cuenta

Usa Node.js 22.22+ y pnpm. Inicia el backend en su propio repositorio con
`pnpm install --frozen-lockfile && pnpm build && pnpm start`.

Abre el día de ejemplo una vez después de cada reinicio del backend (los datos se guardan en memoria):

```sh
curl -i http://localhost:3000/v1/account-days \
  -H 'Content-Type: application/json' \
  -d '{"accountNumber":"104020010","date":"2026-11-16","openingBalanceInCents":100000,"currency":"PEN"}'
```

En este repositorio ejecuta `pnpm install --frozen-lockfile` y `pnpm dev`.
Abre http://localhost:5173. Vite redirige /v1 a http://localhost:3000.
Agrega un crédito de 250 y un débito de 100. El saldo calculado debe ser S/ 1,150.00.

- `pnpm test`: Vitest y React Testing Library.
- `pnpm build`: verificación de TypeScript y paquete de producción en dist/.

La funcionalidad de movimientos contiene la pantalla, la validación y las llamadas a la API.

## Componentes de la interfaz

La pantalla está hecha con [shadcn/ui](https://ui.shadcn.com) sobre Tailwind CSS v4, instalado con su CLI
(`components.json`, estilo radix-vega). Los componentes generados están en `src/shared/ui/` (Button,
Input, Native Select, Label, Card, Badge y Table) y se usan sin cambios. Los colores vienen de las
variables del tema en `src/index.css`. No hay CSS propio para componentes; el diseño usa clases de Tailwind.
Native Select conserva el `<select>` nativo, así que el formulario funciona con FormData y con su reinicio.
