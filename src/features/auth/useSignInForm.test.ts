import { act, renderHook } from '@testing-library/react-native';
import { useSignInForm } from './useSignInForm';
import { supabase } from '@/lib/supabase';
import { syncSignedInProfile } from '@/features/auth/syncSignedInProfile';

jest.mock('@/lib/supabase', () => ({
  supabase: { auth: { signInWithOtp: jest.fn(), verifyOtp: jest.fn() } },
}));

jest.mock('@/features/auth/syncSignedInProfile', () => ({
  syncSignedInProfile: jest.fn(),
}));

const signInWithOtp = supabase.auth.signInWithOtp as jest.Mock;
const verifyOtp = supabase.auth.verifyOtp as jest.Mock;
const syncSignedInProfileMock = syncSignedInProfile as jest.Mock;

async function advanceToCodePhase() {
  signInWithOtp.mockResolvedValue({ data: {}, error: null });
  const rendered = await renderHook(() => useSignInForm());
  await act(() => rendered.result.current.setEmail('worker@company.com.au'));
  await act(() => rendered.result.current.sendCode());
  return rendered;
}

describe('useSignInForm', () => {
  beforeEach(() => {
    signInWithOtp.mockReset();
    verifyOtp.mockReset();
    syncSignedInProfileMock.mockReset();
  });

  describe('sendCode', () => {
    it('rejects an empty email', async () => {
      const { result } = await renderHook(() => useSignInForm());

      await act(() => result.current.sendCode());

      expect(result.current.phase).toBe('email');
      expect(result.current.error).toBe('Enter your work email.');
      expect(signInWithOtp).not.toHaveBeenCalled();
    });

    it('rejects a malformed email', async () => {
      const { result } = await renderHook(() => useSignInForm());

      await act(() => result.current.setEmail('not-an-email'));
      await act(() => result.current.sendCode());

      expect(result.current.error).toBe('Enter a valid work email address.');
    });

    it('moves to the code phase for a registered email', async () => {
      signInWithOtp.mockResolvedValue({ data: {}, error: null });
      const { result } = await renderHook(() => useSignInForm());

      await act(() => result.current.setEmail('worker@company.com.au'));
      await act(() => result.current.sendCode());

      expect(signInWithOtp).toHaveBeenCalledWith({
        email: 'worker@company.com.au',
        options: { shouldCreateUser: false },
      });
      expect(result.current.phase).toBe('code');
      expect(result.current.error).toBeNull();
    });

    it('shows a clear message for an unregistered email', async () => {
      signInWithOtp.mockResolvedValue({
        data: {},
        error: { message: 'Signups not allowed for otp' },
      });
      const { result } = await renderHook(() => useSignInForm());

      await act(() => result.current.setEmail('stranger@company.com.au'));
      await act(() => result.current.sendCode());

      expect(result.current.phase).toBe('email');
      expect(result.current.error).toBe(
        "That email isn't registered yet. Ask your supervisor to add you.",
      );
    });

    it('shows a generic message for other failures', async () => {
      signInWithOtp.mockResolvedValue({
        data: {},
        error: { message: 'Network request failed' },
      });
      const { result } = await renderHook(() => useSignInForm());

      await act(() => result.current.setEmail('worker@company.com.au'));
      await act(() => result.current.sendCode());

      expect(result.current.error).toBe(
        "Couldn't send the code. Check your connection and try again.",
      );
    });
  });

  describe('verifyCode', () => {
    it('rejects a code that is too short to be numeric', async () => {
      const { result } = await advanceToCodePhase();

      await act(() => result.current.setCode('123'));
      const outcome = await act(() => result.current.verifyCode());

      expect(outcome).toEqual({ success: false });
      expect(result.current.error).toBe('Enter the code we emailed you.');
      expect(verifyOtp).not.toHaveBeenCalled();
    });

    it('signs in and syncs the profile on a correct code', async () => {
      verifyOtp.mockResolvedValue({ data: {}, error: null });
      syncSignedInProfileMock.mockResolvedValue(undefined);
      const { result } = await advanceToCodePhase();

      await act(() => result.current.setCode('123456'));
      const outcome = await act(() => result.current.verifyCode());

      expect(verifyOtp).toHaveBeenCalledWith({
        email: 'worker@company.com.au',
        token: '123456',
        type: 'email',
      });
      expect(syncSignedInProfileMock).toHaveBeenCalled();
      expect(outcome).toEqual({ success: true });
      expect(result.current.error).toBeNull();
    });

    it('shows an error for a wrong or expired code', async () => {
      verifyOtp.mockResolvedValue({ data: {}, error: { message: 'Token has expired' } });
      const { result } = await advanceToCodePhase();

      await act(() => result.current.setCode('123456'));
      const outcome = await act(() => result.current.verifyCode());

      expect(outcome).toEqual({ success: false });
      expect(result.current.error).toBe('That code is wrong or expired. Check it and try again.');
      expect(syncSignedInProfileMock).not.toHaveBeenCalled();
    });

    it('shows an error when the account has no profile yet', async () => {
      verifyOtp.mockResolvedValue({ data: {}, error: null });
      syncSignedInProfileMock.mockRejectedValue(new Error('No profile found'));
      const { result } = await advanceToCodePhase();

      await act(() => result.current.setCode('123456'));
      const outcome = await act(() => result.current.verifyCode());

      expect(outcome).toEqual({ success: false });
      expect(result.current.error).toBe(
        "Signed in, but your account isn't set up yet. Contact your supervisor.",
      );
    });
  });

  describe('changeEmail', () => {
    it('resets back to the email phase', async () => {
      const { result } = await advanceToCodePhase();

      await act(() => result.current.changeEmail());

      expect(result.current.phase).toBe('email');
      expect(result.current.code).toBe('');
      expect(result.current.error).toBeNull();
    });
  });
});
