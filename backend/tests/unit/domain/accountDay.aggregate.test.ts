import { AccountDay } from '@domain/aggregates/index.js';
import { Movement } from '@domain/entities/index.js';
import { Money } from '@domain/value-objects/index.js';

const dayOf = () =>
  AccountDay.open({
    accountNumber: '104020010',
    date: '2026-11-16',
    openingBalance: Money.of(100_000, 'PEN'),
  });

describe('The day of an account', () => {
  it('calculates its closing as the opening plus the credits minus the debits', () => {
    const day = dayOf();
    day.addMovement(new Movement('CREDIT', Money.of(25_000, 'PEN'), 'Cobranza'));
    day.addMovement(new Movement('DEBIT', Money.of(10_000, 'PEN'), 'Proveedor'));

    expect(day.calculatedClosing.cents).toBe(115_000);
  });

  it('closes when the bank balance matches the opening plus credits minus debits', () => {
    const day = dayOf();
    day.addMovement(new Movement('CREDIT', Money.of(25_000, 'PEN'), 'Cobranza'));
    day.addMovement(new Movement('DEBIT', Money.of(10_000, 'PEN'), 'Proveedor'));

    day.close(Money.of(115_000, 'PEN'));

    expect(day.status).toBe('CLOSED');
    expect(day.calculatedClosing.cents).toBe(115_000);
  });

  it.each([
    [114_000, 'Al banco le faltan 10.00 PEN.'],
    [116_000, 'Al banco le sobran 10.00 PEN.'],
  ] as const)('reports the difference and stays open for %i cents', (cents, detail) => {
    const day = dayOf();
    day.addMovement(new Movement('CREDIT', Money.of(25_000, 'PEN'), 'Cobranza'));
    day.addMovement(new Movement('DEBIT', Money.of(10_000, 'PEN'), 'Proveedor'));

    expect(() => day.close(Money.of(cents, 'PEN'))).toThrow(
      expect.objectContaining({ code: 'BALANCE_MISMATCH', details: [detail] }) as Error,
    );
    expect(day.status).toBe('OPEN');
    expect(day.calculatedClosing.cents).toBe(115_000);
  });

  it('rejects another currency without closing the day', () => {
    const day = dayOf();

    expect(() => day.close(Money.of(100_000, 'USD'))).toThrow(
      expect.objectContaining({ code: 'CURRENCY_MISMATCH' }) as Error,
    );
    expect(day.status).toBe('OPEN');
  });

  it('rejects movements and repeated closings before comparing currencies', () => {
    const day = dayOf();
    day.close(Money.of(100_000, 'PEN'));

    const closed = expect.objectContaining({ code: 'DAY_CLOSED' }) as Error;
    expect(() => day.close(Money.of(100_000, 'PEN'))).toThrow(closed);
    expect(() => day.close(Money.of(100_000, 'USD'))).toThrow(closed);
    expect(() => day.addMovement(new Movement('CREDIT', Money.of(1, 'PEN'), 'Cobranza'))).toThrow(
      closed,
    );
    expect(day.status).toBe('CLOSED');
    expect(day.movements).toHaveLength(0);
  });

  it('starts open and without movements', () => {
    const day = dayOf();

    expect(day.status).toBe('OPEN');
    expect(day.movements).toHaveLength(0);
    expect(day.calculatedClosing.cents).toBe(100_000);
  });

  it('refuses a movement in another currency than the account', () => {
    const day = dayOf();

    expect(() => day.addMovement(new Movement('CREDIT', Money.of(1, 'USD'), 'Cobranza'))).toThrow(
      expect.objectContaining({ code: 'CURRENCY_MISMATCH' }) as Error,
    );
    expect(day.movements).toHaveLength(0);
  });

  it('refuses a movement when the day is closed', () => {
    const day = AccountDay.read({
      accountNumber: '104020010',
      date: '2026-11-16',
      openingBalance: Money.of(100_000, 'PEN'),
      status: 'CLOSED',
    });

    expect(() => day.addMovement(new Movement('CREDIT', Money.of(1, 'PEN'), 'Cobranza'))).toThrow(
      expect.objectContaining({ code: 'DAY_CLOSED' }) as Error,
    );
  });
});
