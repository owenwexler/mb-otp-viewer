import { createFileRoute } from '@tanstack/react-router';
import { createServerFn } from '@tanstack/react-start';
import { useState } from 'react';
import { z } from 'zod';
import { createMockabaseClient } from '#/mockabase/mockabaseClient';
import type { Provider } from '#/typedefs/Provider';
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card';
import { Button } from '#/components/ui/button';
import { Input } from '#/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select';

type IdentifierType = 'email' | 'phone';

const inputSchema = z.object({
  userIdentifier: z.string(),
  identifierType: z.enum(['email', 'phone']),
});

const showOtpAction = createServerFn({ method: 'POST' })
  .inputValidator(inputSchema)
  .handler(async ({ data }) => {
    const { userIdentifier, identifierType } = data
    const providerType: Provider = identifierType === 'phone' ? 'phone' : 'email-passwordless'
    const client = createMockabaseClient({
      mockabaseUrl: process.env.MOCKABASE_URL ?? 'http://localhost:4200',
    })
    const result = await client.auth.showOtp({ userIdentifier, providerType })
    if (result.error) {
      return { otp: null, error: 'Could not retrieve OTP. Check that the user exists.' }
    }
    const otp = (result.data as unknown as Record<string, unknown> | null)?.otp as string | null
    return { otp: otp ?? null, error: otp ? null : 'No OTP is currently assigned to this user.' };
  });

export const Route = createFileRoute('/')({ component: App });

function App() {
  const [identifier, setIdentifier] = useState('');
  const [identifierType, setIdentifierType] = useState<IdentifierType>('email');
  const [otp, setOtp] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleShowOtp() {
    if (!identifier.trim()) return;
    setLoading(true);
    setError(null);
    setOtp(null);
    try {
      const result = await showOtpAction({
        data: { userIdentifier: identifier.trim(), identifierType },
      });
      setOtp(result.otp);
      setError(result.error);
    } catch {
      setError('Failed to connect to Mockabase. Is the server running?');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className="flex min-h-screen w-full flex-col items-center justify-center gap-6 px-4"
      style={{
        background:
          'radial-gradient(ellipse at center, #3d3d3d 0%, #1c1c1c 55%, #0a0a0a 100%)',
      }}
    >
      <h1 className="text-xl font-bold tracking-tight text-gray-300">Mockabase OTP Viewer</h1>

      <Card className="w-full max-w-sm bg-gray-200 text-gray-900">
        <CardHeader>
          <CardTitle className="text-center text-sm font-semibold uppercase tracking-widest text-gray-500">
            One-Time Password
          </CardTitle>
        </CardHeader>
        <CardContent className="flex min-h-24 items-center justify-center">
          {otp ? (
            <p className="text-6xl font-bold tracking-widest text-gray-900">{otp}</p>
          ) : error ? (
            <p className="text-sm text-red-600">{error}</p>
          ) : (
            <p className="text-sm text-gray-400">
              Enter a user identifier below and click Show OTP.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="flex w-full max-w-sm gap-2">
        <Input
          className="flex-1 rounded-full bg-white text-black"
          placeholder={identifierType === 'email' ? 'user@example.com' : '+15551234567'}
          value={identifier}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setIdentifier(e.target.value)}
          onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === 'Enter') handleShowOtp()
          }}
        />
        <Select
          value={identifierType}
          onValueChange={(val: string | null) => { if (val) setIdentifierType(val as IdentifierType) }}
        >
          <SelectTrigger className="w-28 bg-white text-black">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="email">Email</SelectItem>
            <SelectItem value="phone">Phone</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button
        variant="secondary"
        className="w-full max-w-sm bg-gray-200 text-gray-800 hover:bg-gray-300"
        onClick={handleShowOtp}
        disabled={loading || !identifier.trim()}
      >
        {loading ? 'Loading…' : 'Show OTP'}
      </Button>
    </main>
  )
}
