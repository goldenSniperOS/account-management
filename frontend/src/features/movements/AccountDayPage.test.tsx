import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AccountDayPage } from './AccountDayPage';

const day = {
  accountNumber: '104020010',
  date: '2026-11-16',
  currency: 'PEN',
  status: 'OPEN',
  openingBalanceInCents: 100000,
  calculatedClosingInCents: 100000,
  movements: [],
};
const http = vi.fn<typeof fetch>();
beforeEach(() => {
  vi.stubGlobal('fetch', http.mockReset());
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('identifies the account movements page', () => {
  http.mockReturnValue(new Promise(() => {}));
  render(<AccountDayPage />);
  expect(screen.getByRole('heading', { name: 'Movimientos de la cuenta' })).toBeTruthy();
  expect(screen.getByRole('status').textContent).toContain('Cargando');
});

async function submit() {
  http.mockResolvedValueOnce(Response.json(day));
  render(<AccountDayPage />);
  await screen.findByText('Todavía no hay movimientos.');
  fireEvent.change(screen.getByLabelText(/Importe/), { target: { value: '0.29' } });
  fireEvent.change(screen.getByLabelText('Descripción'), { target: { value: 'Cobranza' } });
  return screen.getByRole('button', { name: 'Registrar movimiento' });
}

it('blocks a second submission and shows the refreshed day', async () => {
  const button = await submit();
  http
    .mockResolvedValueOnce(new Response(null, { status: 201 }))
    .mockResolvedValueOnce(
      Response.json({
        ...day,
        calculatedClosingInCents: 100029,
        movements: [{ kind: 'CREDIT', amountInCents: 29, description: 'Cobranza' }],
      }),
    );
  fireEvent.click(button);
  expect((button as HTMLButtonElement).disabled).toBe(true);
  await screen.findByText('Cobranza');
  expect(screen.getByText(/1,000\.29/)).toBeTruthy();
});

it('keeps the form and API message on rejection', async () => {
  const button = await submit();
  http.mockResolvedValueOnce(
    Response.json(
      { error: { code: 'INVALID_AMOUNT', message: 'Importe inválido.' } },
      { status: 400 },
    ),
  );
  fireEvent.click(button);
  expect((await screen.findByRole('alert')).textContent).toBe('Importe inválido.');
  expect(screen.getByDisplayValue('0.29')).toBeTruthy();
});

it.each([true, false])(
  'only retries GET after a failed response (confirmed: %s)',
  async (confirmed) => {
    const button = await submit();
    if (confirmed) http.mockResolvedValueOnce(new Response(null, { status: 201 }));
    http.mockRejectedValueOnce(new TypeError());
    fireEvent.click(button);
    expect((await screen.findByRole('alert')).textContent).toContain(
      confirmed ? 'registró' : 'confirmar',
    );
    expect(screen.queryByLabelText('Descripción')).toBeNull();
    http.mockResolvedValueOnce(Response.json(day));
    fireEvent.click(screen.getByText('Actualizar cuenta'));
    await screen.findByLabelText('Descripción');
    expect(http.mock.calls.filter(([, init]) => init?.method === 'POST')).toHaveLength(1);
  },
);

it('allows retry after an initial load error and prevents posting on closed days', async () => {
  http
    .mockRejectedValueOnce(new TypeError())
    .mockResolvedValueOnce(Response.json({ ...day, status: 'CLOSED' }));
  render(<AccountDayPage />);
  fireEvent.click(await screen.findByText('Actualizar cuenta'));
  await screen.findByText('Día cerrado');
  expect(screen.queryByLabelText('Descripción')).toBeNull();
});
