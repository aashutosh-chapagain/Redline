import { useCallback, useState } from 'react';
import { z } from 'zod';
import type { AuthError } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { syncSignedInProfile } from '@/features/auth/syncSignedInProfile';

const emailSchema = z
  .string()
  .trim()
  .min(1, 'Enter your work email.')
  .email('Enter a valid work email address.');

// Supabase's OTP length is a project setting, not something we control —
// don't assume 6 digits specifically, just that it's numeric.
const codeSchema = z
  .string()
  .trim()
  .regex(/^\d{4,10}$/, 'Enter the code we emailed you.');

export type SignInPhase = 'email' | 'code';

// Confirmed against the live project: `shouldCreateUser: false` against an
// email with no existing account returns { code: 'otp_disabled', message:
// 'Signups not allowed for otp' }.
function mapSignInError(error: AuthError): string {
  if (error.message.toLowerCase().includes('signups not allowed')) {
    return "That email isn't registered yet. Ask your supervisor to add you.";
  }
  return "Couldn't send the code. Check your connection and try again.";
}

export function useSignInForm() {
  const [phase, setPhase] = useState<SignInPhase>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendCode = useCallback(async () => {
    const result = emailSchema.safeParse(email);
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    // Normalize to the trimmed value so verifyCode later sends the exact
    // same string signInWithOtp did — a stray trailing space (e.g. from
    // iOS autofill suggesting a previously-used email) made Supabase
    // reject verifyOtp with "Invalid email format" even though the code
    // itself was right.
    setEmail(result.data);

    setSubmitting(true);
    setError(null);

    const { error: signInError } = await supabase.auth.signInWithOtp({
      email: result.data,
      options: { shouldCreateUser: false },
    });

    setSubmitting(false);

    if (signInError) {
      setError(mapSignInError(signInError));
      return;
    }

    setPhase('code');
  }, [email]);

  const verifyCode = useCallback(async (): Promise<{ success: boolean }> => {
    const result = codeSchema.safeParse(code);
    if (!result.success) {
      setError(result.error.issues[0].message);
      return { success: false };
    }

    setSubmitting(true);
    setError(null);

    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: result.data,
      type: 'email',
    });

    if (verifyError) {
      setSubmitting(false);
      setError('That code is wrong or expired. Check it and try again.');
      return { success: false };
    }

    try {
      await syncSignedInProfile();
    } catch {
      setSubmitting(false);
      setError("Signed in, but your account isn't set up yet. Contact your supervisor.");
      return { success: false };
    }

    setSubmitting(false);
    return { success: true };
  }, [email, code]);

  const changeEmail = useCallback(() => {
    setPhase('email');
    setCode('');
    setError(null);
  }, []);

  return {
    phase,
    email,
    setEmail,
    code,
    setCode,
    submitting,
    error,
    sendCode,
    verifyCode,
    changeEmail,
  };
}
