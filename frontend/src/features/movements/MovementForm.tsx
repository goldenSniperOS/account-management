import { useId, useState, type FormEvent } from 'react';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select';
import type { NewMovement } from './models/accountDay';
import { validateMovement } from './validation/validateMovement';

interface Props {
  currency: string;
  onSubmit: (movement: NewMovement) => Promise<void>;
}

export function MovementForm({ currency, onSubmit }: Props) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const id = useId();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    setError('');
    setSending(true);
    try {
      const movement = validateMovement(
        {
          kind: String(data.get('kind')),
          amount: String(data.get('amount')),
          description: String(data.get('description')),
        },
        currency,
      );
      await onSubmit(movement);
      form.reset();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Revisa los datos ingresados.');
    } finally {
      setSending(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>Nuevo movimiento</h2>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="grid gap-3">
          <fieldset
            disabled={sending}
            className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1.6fr_auto]"
          >
            <div className="grid min-w-0 gap-2">
              <Label htmlFor={`${id}-kind`}>Tipo</Label>
              <NativeSelect id={`${id}-kind`} name="kind" className="w-full [&_select]:text-base md:[&_select]:text-sm">
                <NativeSelectOption value="CREDIT">Abono (+)</NativeSelectOption>
                <NativeSelectOption value="DEBIT">Cargo (−)</NativeSelectOption>
              </NativeSelect>
            </div>
            <div className="grid min-w-0 gap-2">
              <Label htmlFor={`${id}-amount`}>Importe ({currency})</Label>
              <Input
                id={`${id}-amount`}
                name="amount"
                inputMode="decimal"
                placeholder="0.00"
                autoComplete="off"
              />
            </div>
            <div className="grid min-w-0 gap-2">
              <Label htmlFor={`${id}-description`}>Descripción</Label>
              <Input
                id={`${id}-description`}
                name="description"
                placeholder="Ej. Cobranza"
                maxLength={200}
              />
            </div>
            <Button type="submit" disabled={sending}>
              {sending ? 'Registrando…' : 'Registrar movimiento'}
            </Button>
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
