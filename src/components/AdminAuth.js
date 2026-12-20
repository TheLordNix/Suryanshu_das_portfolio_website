
import React, { useEffect, useState } from 'react';
import {
  signIn,
  confirmSignIn,
  signOut,
  fetchAuthSession,
} from 'aws-amplify/auth';

export default function AdminAuth({ children }) {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [stage, setStage] = useState('signIn');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const verifyAdmin = async () => {
    const session = await fetchAuthSession();
    const groups =
      session.tokens?.idToken?.payload?.['cognito:groups'] || [];

    if (!groups.includes('ADMINS')) {
      await signOut();
      setIsAdmin(false);
      setError('Access denied. You are not an administrator.');
      return false;
    }

    setIsAdmin(true);
    setError('');
    return true;
  };

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const session = await fetchAuthSession();

        if (!active) return;

        if (session.tokens?.idToken) {
          await verifyAdmin();
        }
      } catch (err) {
        console.log('No active admin session.');
      } finally {
        if (active) setLoading(false);
      }
    };

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  const handleSignIn = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const result = await signIn({
        username: email.trim(),
        password,
      });

      if (result.isSignedIn) {
        await verifyAdmin();
      } else if (
        result.nextStep.signInStep ===
        'CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED'
      ) {
        setStage('newPassword');
      } else {
        setError(
          `Additional authentication required: ${result.nextStep.signInStep}`
        );
      }
    } catch (err) {
      setError(err.message || 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewPassword = async (event) => {
    event.preventDefault();
    setError('');

    if (newPassword.length < 8) {
      setError('Use a password with at least 8 characters.');
      return;
    }

    setSubmitting(true);

    try {
      const result = await confirmSignIn({
        challengeResponse: newPassword,
      });

      if (result.isSignedIn) {
        await verifyAdmin();
      } else {
        setError(
          `Additional authentication required: ${result.nextStep.signInStep}`
        );
      }
    } catch (err) {
      setError(err.message || 'Could not update password.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    setIsAdmin(false);
    setStage('signIn');
    setPassword('');
    setNewPassword('');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Checking administrator access...
      </div>
    );
  }

  if (isAdmin) {
    return (
      <>
        <button
          onClick={handleSignOut}
          className="fixed top-4 right-4 z-[10000] bg-gray-900 text-white px-4 py-2 rounded-lg"
        >
          Sign out
        </button>
        {children}
      </>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#ebc686] p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Portfolio Admin
        </h1>

        <p className="text-gray-500 mb-6">
          Sign in with your administrator account.
        </p>

        {stage === 'signIn' ? (
          <form onSubmit={handleSignIn} className="space-y-4">
            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border rounded-lg p-3"
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full border rounded-lg p-3"
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gray-900 text-white rounded-lg p-3 disabled:opacity-50"
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleNewPassword} className="space-y-4">
            <p className="text-sm text-gray-600">
              Your temporary password must be replaced with a new password.
            </p>

            <input
              type="password"
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              className="w-full border rounded-lg p-3"
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-gray-900 text-white rounded-lg p-3 disabled:opacity-50"
            >
              {submitting ? 'Updating...' : 'Set new password'}
            </button>
          </form>
        )}

        {error && (
          <p className="text-red-600 text-sm mt-4" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
