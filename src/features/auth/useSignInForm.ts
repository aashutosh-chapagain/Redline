import { useCallback, useState } from 'react';
import { z } from 'zod';

const emailSchema = z
  .string()
  .trim()
  .min(1, 'Enter your work email.')
  .email('Enter a valid work email address.');

export function useSignInForm() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(() => {
    const result = emailSchema.safeParse(email);
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    setError(null);
  }, [email]);

  return { email, setEmail, error, handleSubmit };
}
