import { CloseAccountDay } from '@application/usecases/index.js';
import { AccountDay } from '@domain/aggregates/index.js';
import { Money } from '@domain/value-objects/index.js';
import { InMemoryAccountDayRepository } from '@infrastructure/repository/inMemoryAccountDay.repository.js';

const ACCOUNT_NUMBER = '104020010';
const DATE = '2026-11-16';
const COMMAND = {
  accountNumber: ACCOUNT_NUMBER,
  date: DATE,
  closingBalanceInCents: 115_000,
  currency: 'PEN',
};

function setup(days: AccountDay[]) {
  const accountDayRepository = new InMemoryAccountDayRepository(days);
  const save = jest.spyOn(accountDayRepository, 'save');
  const useCase = new CloseAccountDay({ accountDayRepository });
  return { accountDayRepository, save, useCase };
}

const openDay = () =>
  AccountDay.open({
    accountNumber: ACCOUNT_NUMBER,
    date: DATE,
    openingBalance: Money.of(115_000, 'PEN'),
  });

describe('Closing the day of an account', () => {
  it('persists a matching closing', async () => {
    const { accountDayRepository, save, useCase } = setup([openDay()]);

    await useCase.execute(COMMAND);

    expect(save).toHaveBeenCalledTimes(1);
    expect((await accountDayRepository.find(ACCOUNT_NUMBER, DATE))?.status).toBe('CLOSED');
  });

  it('reports a mismatch without saving', async () => {
    const { accountDayRepository, save, useCase } = setup([openDay()]);

    await expect(
      useCase.execute({ ...COMMAND, closingBalanceInCents: 114_000 }),
    ).rejects.toMatchObject({
      code: 'BALANCE_MISMATCH',
      details: ['Al banco le faltan 10.00 PEN.'],
    });
    expect(save).not.toHaveBeenCalled();
    expect((await accountDayRepository.find(ACCOUNT_NUMBER, DATE))?.status).toBe('OPEN');
  });

  it('does not create a missing day', async () => {
    const { accountDayRepository, save, useCase } = setup([]);

    await expect(useCase.execute(COMMAND)).rejects.toMatchObject({ code: 'DAY_NOT_FOUND' });
    expect(save).not.toHaveBeenCalled();
    expect(await accountDayRepository.find(ACCOUNT_NUMBER, DATE)).toBeUndefined();
  });
});
