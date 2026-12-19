// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ApiError } from '@/shared/http/ApiError';
import { addMovement, getAccountDay } from './accountDay.api';

const url = '/v1/account-days/104020010/2026-11-16';
const movement = { kind: 'CREDIT', amountInCents: 25000, currency: 'PEN', description: 'Cobranza' } as const;
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock.mockReset());
});

afterEach(() => vi.unstubAllGlobals());

it('reads the day and its balances from the API', async () => {
  const day = {
    accountNumber: '104020010', date: '2026-11-16', status: 'OPEN', currency: 'PEN',
    openingBalanceInCents: 100000, calculatedClosingInCents: 125000,
    movements: [{ kind: 'CREDIT', amountInCents: 25000, description: 'Cobranza' }],
  };
  fetchMock.mockResolvedValueOnce(Response.json(day));
  await expect(getAccountDay()).resolves.toEqual(day);
  const [path, options] = fetchMock.mock.calls[0];
  expect(path).toBe(url);
  expect(options?.method ?? 'GET').toBe('GET');
});

it('sends cents as a number and accepts an empty 201', async () => {
  fetchMock.mockResolvedValueOnce(new Response(null, { status: 201 }));
  await expect(addMovement(movement)).resolves.toBeUndefined();
  expect(fetchMock).toHaveBeenCalledExactlyOnceWith(`${url}/movements`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(movement),
  });
});

it('preserves business errors from NestJS', async () => {
  const error = { code: 'DAY_CLOSED', message: 'El día ya está cerrado: no admite cambios.', details: ['El día 2026-11-16 de la cuenta 104020010.'] };
  fetchMock.mockResolvedValueOnce(Response.json({ error }, { status: 400 }));
  await expect(addMovement(movement)).rejects.toMatchObject({ ...error, status: 400 });
});

it('recognizes the validation pipe response', async () => {
  const message = ['amountInCents must be an integer number'];
  fetchMock.mockResolvedValueOnce(Response.json({ message, error: 'Unprocessable Entity' }, { status: 422 }));
  await expect(addMovement(movement)).rejects.toMatchObject({ status: 422, code: 'VALIDATION_ERROR', details: message });
});

it.each(['', '<html>Unavailable</html>'])('normalizes an unexpected HTTP error body: %s', async body => {
  fetchMock.mockResolvedValueOnce(new Response(body, { status: 500 }));
  await expect(getAccountDay()).rejects.toMatchObject({ status: 500, code: 'HTTP_ERROR' });
});

it('reports a lost response without retrying the POST', async () => {
  fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
  const result = addMovement(movement);
  await expect(result).rejects.toBeInstanceOf(ApiError);
  await expect(result).rejects.toMatchObject({ code: 'NETWORK_ERROR', status: null });
  expect(fetchMock).toHaveBeenCalledTimes(1);
});
