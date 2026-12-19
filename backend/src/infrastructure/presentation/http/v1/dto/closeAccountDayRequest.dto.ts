import { IsInt, Matches } from 'class-validator';

export class CloseAccountDayRequestDto {
  @IsInt()
  closingBalanceInCents!: number;

  @Matches(/^[A-Z]{3}$/)
  currency!: string;
}
