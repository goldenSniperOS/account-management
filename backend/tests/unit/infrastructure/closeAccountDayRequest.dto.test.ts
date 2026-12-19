import { CloseAccountDayRequestDto } from '@infrastructure/presentation/http/v1/dto/index.js';
import { validateSync } from 'class-validator';

function invalidFields(closingBalanceInCents: number, currency: string) {
  const dto = Object.assign(new CloseAccountDayRequestDto(), { closingBalanceInCents, currency });
  return validateSync(dto).map((error) => error.property);
}

describe('Closing request', () => {
  it('accepts three uppercase letters without restricting the currency to PEN or USD', () => {
    expect(invalidFields(0, 'EUR')).toEqual([]);
    for (const currency of ['eur', 'EU', 'EURO', '123']) {
      expect(invalidFields(0, currency)).toEqual(['currency']);
    }
  });

  it('accepts negative whole cents but not fractional cents', () => {
    expect(invalidFields(-1, 'PEN')).toEqual([]);
    expect(invalidFields(1.5, 'PEN')).toEqual(['closingBalanceInCents']);
  });
});
