import { Money } from '@/shared/domain/Money';
import { Badge } from '@/shared/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';
import type { AccountDay } from './models/accountDay';

interface Props {
  account: AccountDay;
}

export function AccountSummary({ account }: Props) {
  return (
    <Card aria-label="Resumen de cuenta" role="region" className="border-0 bg-[#13334c] text-white">
      <CardContent className="grid gap-6 sm:grid-cols-3">
        <div className="min-w-0">
          <p className="text-sm text-[#c3d7e6]">
            Cuenta · {account.date.split('-').reverse().join('/')}
          </p>
          <p className="truncate text-2xl font-semibold tabular-nums">{account.accountNumber}</p>
          <Badge variant="secondary" className="mt-1">
            {account.status === 'OPEN' ? 'Día abierto' : 'Día cerrado'}
          </Badge>
        </div>
        <div className="min-w-0">
          <p className="text-sm text-[#c3d7e6]">Saldo inicial</p>
          <p className="text-2xl font-semibold tabular-nums">
            {Money.of(account.openingBalanceInCents, account.currency).format()}
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-sm text-[#c3d7e6]">Saldo calculado</p>
          <p className="text-2xl font-semibold tabular-nums">
            {Money.of(account.calculatedClosingInCents, account.currency).format()}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export function MovementTable({ account }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <h2>Movimientos del día</h2>
          <Badge variant="secondary">{account.movements.length}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!account.movements.length ? (
          <p className="py-6 text-center text-muted-foreground">Todavía no hay movimientos.</p>
        ) : (
          <Table aria-label="Movimientos del día" className="table-fixed">
            <TableHeader>
              <TableRow>
                <TableHead>Descripción</TableHead>
                <TableHead className="w-1/5">Tipo</TableHead>
                <TableHead className="w-1/3 text-right">Importe</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {account.movements.map((movement, index) => {
                const credit = movement.kind === 'CREDIT';
                return (
                  <TableRow key={index}>
                    <TableCell className="truncate">{movement.description}</TableCell>
                    <TableCell>{credit ? 'Abono' : 'Cargo'}</TableCell>
                    <TableCell
                      className={`text-right font-medium tabular-nums ${
                        credit ? 'text-primary' : 'text-destructive'
                      }`}
                    >
                      {credit ? '+ ' : '− '}
                      {Money.of(movement.amountInCents, account.currency).format()}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
