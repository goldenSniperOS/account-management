import { expect, it } from 'vitest';
import { Money } from './Money';

it.each([
  ['125', 12500],
  ['125.5', 12550],
  ['125.50', 12550],
  ['0.29', 29],
  ['-0.05', -5],
  ['90071992547409.91', Number.MAX_SAFE_INTEGER],
] as const)('converts %s to exact cents', (input, cents) => {
  const money = Money.fromInput(input, 'PEN');
  expect(money.cents).toBe(cents);
  expect(money.currency).toBe('PEN');
});

it.each(['', '125.', '125.555', '1e3', '12,50'])('rejects invalid input "%s"', (input) => {
  expect(() => Money.fromInput(input, 'PEN')).toThrow(
    'Ingresa un importe con hasta dos decimales.',
  );
});

it('rejects fractional or unsafe cents instead of rounding', () => {
  expect(() => Money.of(1.5, 'PEN')).toThrow('El importe en centavos no es válido.');
  expect(() => Money.fromInput('90071992547409.92', 'PEN')).toThrow(
    'El importe en centavos no es válido.',
  );
});

it('allows zero and negative balances but only calls amounts above zero positive', () => {
  expect(Money.zero('PEN').isPositive()).toBe(false);
  expect(Money.of(-1, 'PEN').isPositive()).toBe(false);
  expect(Money.of(1, 'PEN').isPositive()).toBe(true);
});

it('formats soles without changing the original cents', () => {
  const amount = Money.of(125050, 'PEN');
  expect(amount.format()).toMatch(/^S\/\s1,250\.50$/);
  expect(amount.cents).toBe(125050);
});
