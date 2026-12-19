# Decisiones de la prueba

**Persistencia.** Agregué `save` al puerto y lo llamo desde `OpenAccountDay` y `AddMovement`. El repositorio en memoria guarda una copia del día por cuenta y fecha: modificar una instancia leída no cambia lo guardado hasta llamar a `save`. Los datos se pierden al reiniciar; no agregué base de datos.

**Cierre.** Elegí `POST /v1/account-days/{accountNumber}/{date}/closings`: registra el cierre de un día con un sustantivo plural, como pide `AGENTS.md`. `PATCH` también era válido, pero obliga a leer el cuerpo para saber qué cambia. Recibe `{"closingBalanceInCents":115000,"currency":"PEN"}` y responde `201` sin cuerpo. `AccountDay` decide: rechaza un día cerrado (la misma regla que para los movimientos), resta el saldo del banco al calculado y solo pasa a `CLOSED` si la diferencia es cero. Si no cuadra, responde `400 BALANCE_MISMATCH` e indica cuánto falta o sobra. Admití saldos en centavos, incluso cero y negativos, como en la apertura. Dejé como estaban los mensajes `422` de `class-validator` y la validación de `DAY_ALREADY_EXISTS` en la aplicación, porque nadie pidió cambiarlos.

**Pantalla.** Organicé el código por funcionalidad (`features/movements`); en `shared` solo quedan `Money`, el cliente HTTP y los componentes de shadcn/ui, instalados con su CLI sobre Tailwind y sin CSS propio. Uso `fetch`, sin Axios ni Context. La validación, la conversión de soles a centavos sin redondeo y la coordinación del GET y el POST son TypeScript sin React. La página guarda el estado; el resumen y la tabla solo muestran; el formulario maneja el envío y sus errores. Si se pierde la respuesta del POST, no sé si se guardó: bloqueo el formulario y solo permito volver a leer la cuenta, para no duplicar movimientos.

**Qué no hice.** Apertura y cierre desde la pantalla, idempotencia del POST y persistencia real.

**Idioma.** Todo lo que lee el usuario está en español neutro, sin voseo; el código, en inglés.

**IA.** La usé para discutir alternativas, escribir código y pruebas, y verificar el flujo en el navegador. Revisé y puedo explicar cada decisión.
