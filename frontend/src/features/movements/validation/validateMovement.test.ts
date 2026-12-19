import { expect, it } from 'vitest';
import { validateMovement } from './validateMovement';

const input = { kind: 'DEBIT', amount: '0.29', description: ' Pago ' };

it('prepares whole cents and a trimmed description', () => {
  expect(validateMovement(input, 'PEN')).toEqual({
    kind: 'DEBIT',
    amountInCents: 29,
    currency: 'PEN',
    description: 'Pago',
  });
});

it.each([
  { amount: '0' },
  { amount: '-1' },
  { kind: 'OTHER' },
  { description: ' ' },
  { description: 'a'.repeat(201) },
])('rejects invalid movement %o', (change) => {
  expect(() => validateMovement({ ...input, ...change }, 'PEN')).toThrow();
});
