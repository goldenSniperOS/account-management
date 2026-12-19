import { request } from '@/shared/http/request';
import type { AccountDay, NewMovement } from '../models/accountDay';

const ACCOUNT_DAY_URL = '/v1/account-days/104020010/2026-11-16';

export async function getAccountDay(): Promise<AccountDay> {
  const response = await request(ACCOUNT_DAY_URL);
  return response.json();
}

export async function addMovement(movement: NewMovement): Promise<void> {
  await request(`${ACCOUNT_DAY_URL}/movements`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(movement),
  });
}
