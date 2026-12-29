import { useAuth } from './auth/AuthContext';
import { AuthLayout } from './auth/AuthLayout';
import { AuthPage } from './auth/AuthPage';
import { ProfilePage } from './profile/ProfilePage';
import { VerifyEmail } from './auth/VerifyEmail';

export default function App() {
  const { user, loading } = useAuth();

  if (loading) return <p className="mt-[40vh] text-center">Loading…</p>;

  const unverified =
    user && !user.emailVerified && user.providerData.some((p) => p.providerId === 'password');

  if (user && !unverified) return <ProfilePage user={user} />;

  return <AuthLayout>{user ? <VerifyEmail user={user} /> : <AuthPage />}</AuthLayout>;
}
