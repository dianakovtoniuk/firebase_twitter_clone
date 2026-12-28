import { useAuth } from './auth/AuthContext';
import { AuthLayout } from './auth/AuthLayout';
import { AuthPage } from './auth/AuthPage';
import { Account } from './auth/Account';
import { VerifyEmail } from './auth/VerifyEmail';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) return <p className="mt-[40vh] text-center">Loading…</p>;

  const unverified =
    user && !user.emailVerified && user.providerData.some((p) => p.providerId === 'password');

  return (
    <AuthLayout>
      {!user ? (
        <AuthPage />
      ) : unverified ? (
        <VerifyEmail user={user} />
      ) : (
        <Account user={user} />
      )}
    </AuthLayout>
  );
}
