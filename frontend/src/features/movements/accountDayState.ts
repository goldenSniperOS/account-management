import { ApiError } from '@/shared/http/ApiError';
import { addMovement, getAccountDay } from './api/accountDay.api';
import type { AccountDay, NewMovement } from './models/accountDay';

export type AccountDayState =
  | { status: 'loading' }
  | { status: 'ready'; account: AccountDay }
  | { status: 'error' | 'refreshError' | 'unconfirmed'; message: string };

export async function loadDay(): Promise<AccountDayState> {
  try {
    return { status: 'ready', account: await getAccountDay() };
  } catch (error) {
    return {
      status: 'error',
      message: error instanceof ApiError ? error.message : 'No se pudo leer la cuenta.',
    };
  }
}

export async function registerMovement(movement: NewMovement): Promise<AccountDayState> {
  try {
    await addMovement(movement);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 400 || error.status === 422)) throw error;
    return {
      status: 'unconfirmed',
      message:
        'No pudimos confirmar el registro. Revisa los movimientos antes de volver a intentarlo.',
    };
  }
  const updated = await loadDay();
  return updated.status === 'ready'
    ? updated
    : {
        status: 'refreshError',
        message:
          'El movimiento se registró, pero no pudimos actualizar el saldo. No lo vuelvas a enviar.',
      };
}
