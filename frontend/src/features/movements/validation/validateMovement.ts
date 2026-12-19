import { Money } from '@/shared/domain/Money';
import type { NewMovement } from '../models/accountDay';

export interface MovementInput {
  kind: string;
  amount: string;
  description: string;
}

export function validateMovement(input: MovementInput, currency: string): NewMovement {
  const { kind } = input;
  if (kind !== 'CREDIT' && kind !== 'DEBIT') throw new Error('Elige abono o cargo.');
  const amount = Money.fromInput(input.amount, currency);
  if (!amount.isPositive()) throw new Error('El importe debe ser mayor que cero.');
  const description = input.description.trim();
  if (!description || Array.from(description).length > 200) {
    throw new Error('Ingresa una descripción de hasta 200 caracteres.');
  }
  return { kind, amountInCents: amount.cents, currency, description };
}
