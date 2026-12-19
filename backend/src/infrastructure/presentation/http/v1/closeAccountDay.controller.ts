import { CloseAccountDay } from '@application/usecases/index.js';
import { Body, Controller, Param, Post, Version } from '@nestjs/common';
import { AccountDayParamsDto, CloseAccountDayRequestDto } from './dto/index.js';

/** Records a closing and answers 201 when the bank balance matches. */
@Controller('account-days')
export class CloseAccountDayController {
  constructor(private readonly _closeAccountDay: CloseAccountDay) {}

  @Version('1')
  @Post(':accountNumber/:date/closings')
  async close(
    @Param() params: AccountDayParamsDto,
    @Body() body: CloseAccountDayRequestDto,
  ): Promise<void> {
    await this._closeAccountDay.execute({
      accountNumber: params.accountNumber,
      date: params.date,
      closingBalanceInCents: body.closingBalanceInCents,
      currency: body.currency,
    });
  }
}
