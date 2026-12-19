import { AccountDaysModule } from '@infrastructure/modules/accountDays.module.js';
import { configureApp } from '@infrastructure/presentation/http/configureApp.js';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

const DAY = '/v1/account-days/104020010/2026-11-16';
const CLOSING = { closingBalanceInCents: 115_000, currency: 'PEN' };

describe('POST /v1/account-days/:accountNumber/:date/closings', () => {
  let app: INestApplication;
  const api = () => request(app.getHttpServer() as Parameters<typeof request>[0]);
  const close = (body = CLOSING) => api().post(`${DAY}/closings`).send(body);

  beforeEach(async () => {
    const module = await Test.createTestingModule({ imports: [AccountDaysModule] }).compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();
    await api()
      .post('/v1/account-days')
      .send({
        accountNumber: '104020010',
        date: '2026-11-16',
        openingBalanceInCents: 100_000,
        currency: 'PEN',
      })
      .expect(201);
    for (const [kind, amountInCents] of [
      ['CREDIT', 25_000],
      ['DEBIT', 10_000],
    ]) {
      await api()
        .post(`${DAY}/movements`)
        .send({
          kind,
          amountInCents,
          currency: 'PEN',
          description: 'Operación',
        })
        .expect(201);
    }
  });

  afterEach(async () => {
    await app.close();
  });

  it('answers 201 and makes the closing visible on the next read', async () => {
    await close().expect(201, '');
    const day = await api().get(DAY).expect(200);
    expect(day.body).toMatchObject({ status: 'CLOSED', calculatedClosingInCents: 115_000 });
  });

  it('answers 400 with the difference and leaves the day unchanged', async () => {
    const before = await api().get(DAY).expect(200);
    await close({ ...CLOSING, closingBalanceInCents: 114_000 }).expect(400, {
      error: {
        code: 'BALANCE_MISMATCH',
        message: 'El saldo informado no cuadra con el saldo calculado.',
        details: ['Al banco le faltan 10.00 PEN.'],
      },
    });
    await api().get(DAY).expect(200, before.body);
  });

  it('answers 422 for fractional cents without changing the day', async () => {
    const before = await api().get(DAY).expect(200);
    await close({ ...CLOSING, closingBalanceInCents: 10.5 }).expect(422);
    await api().get(DAY).expect(200, before.body);
  });
});
