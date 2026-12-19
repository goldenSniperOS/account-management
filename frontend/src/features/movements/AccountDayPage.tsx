import { useEffect, useState } from 'react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { loadDay, registerMovement, type AccountDayState } from './accountDayState';
import { AccountSummary, MovementTable } from './AccountDetails';
import { MovementForm } from './MovementForm';
import type { NewMovement } from './models/accountDay';

export function AccountDayPage() {
  const [state, setState] = useState<AccountDayState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    loadDay().then((next) => {
      if (active) setState(next);
    });
    return () => {
      active = false;
    };
  }, []);

  async function reload() {
    setState({ status: 'loading' });
    setState(await loadDay());
  }

  async function submit(movement: NewMovement) {
    setState(await registerMovement(movement));
  }

  return (
    <main className="mx-auto grid w-full max-w-5xl gap-5 px-4 py-8 sm:py-12">
      <h1 className="text-3xl font-bold tracking-tight">Movimientos de la cuenta</h1>
      {state.status === 'loading' ? (
        <p role="status" className="text-muted-foreground">
          Cargando la cuenta…
        </p>
      ) : state.status === 'ready' ? (
        <>
          <AccountSummary account={state.account} />
          {state.account.status === 'OPEN' && (
            <MovementForm currency={state.account.currency} onSubmit={submit} />
          )}
          <MovementTable account={state.account} />
        </>
      ) : (
        <Card>
          <CardContent className="grid justify-items-start gap-4">
            <p role="alert" className="text-destructive">
              {state.message}
            </p>
            <Button onClick={reload}>Actualizar cuenta</Button>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
