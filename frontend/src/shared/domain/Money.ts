export class Money {
  private constructor(
    readonly cents: number,
    readonly currency: string,
  ) {}

  static of(cents: number, currency: string): Money {
    if (!Number.isSafeInteger(cents)) throw new Error('El importe en centavos no es válido.');
    return new Money(cents, currency);
  }

  static zero(currency: string): Money {
    return Money.of(0, currency);
  }

  static fromInput(input: string, currency: string): Money {
    if (!/^-?\d+(?:\.\d{1,2})?$/.test(input)) {
      throw new Error('Ingresa un importe con hasta dos decimales.');
    }
    const [units, decimals = ''] = input.split('.');
    return Money.of(Number(units + decimals.padEnd(2, '0')), currency);
  }

  isPositive(): boolean {
    return this.cents > 0;
  }

  format(): string {
    const formatter = new Intl.NumberFormat('es-PE', {
      style: 'currency', currency: this.currency, minimumFractionDigits: 2, maximumFractionDigits: 2,
    });
    const fraction = String(Math.abs(this.cents % 100)).padStart(2, '0');
    return formatter.formatToParts(Math.trunc(this.cents / 100))
      .map(part => part.type === 'fraction' ? fraction : part.value).join('');
  }
}
