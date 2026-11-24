import { act, renderHook } from '@testing-library/react-native';
import { useSignInForm } from './useSignInForm';

describe('useSignInForm', () => {
  it('rejects an empty email', async () => {
    const { result } = await renderHook(() => useSignInForm());

    await act(() => result.current.handleSubmit());

    expect(result.current.error).toBe('Enter your work email.');
  });

  it('rejects a malformed email', async () => {
    const { result } = await renderHook(() => useSignInForm());

    await act(() => result.current.setEmail('not-an-email'));
    await act(() => result.current.handleSubmit());

    expect(result.current.error).toBe('Enter a valid work email address.');
  });

  it('accepts a valid work email', async () => {
    const { result } = await renderHook(() => useSignInForm());

    await act(() => result.current.setEmail('worker@company.com.au'));
    await act(() => result.current.handleSubmit());

    expect(result.current.error).toBeNull();
  });
});
