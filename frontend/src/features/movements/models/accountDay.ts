export interface Movement {
  kind: 'CREDIT' | 'DEBIT';
  amountInCents: number;
  description: string;
}

export interface NewMovement extends Movement {
  currency: string;
}

export interface AccountDay {
  accountNumber: string;
  date: string;
  status: 'OPEN' | 'CLOSED';
  currency: string;
  openingBalanceInCents: number;
  calculatedClosingInCents: number;
  movements: Movement[];
}
