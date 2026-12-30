import { useAuth } from './auth/AuthContext';
import { AuthLayout } from './auth/AuthLayout';
import { AuthPage } from './auth/AuthPage';
import { useRoute } from './lib/useRoute';
import { Shell } from './Shell';
import { UserPage } from './profile/UserPage';
import { FeedPage } from './posts/FeedPage';
import { ProfilePage } from './profile/ProfilePage';
import { VerifyEmail } from './auth/VerifyEmail';

export default function App() {
  const { user, loading } = useAuth();
  const route = useRoute();

  if (loading) return <p className="mt-[40vh] text-center">Loading…</p>;

  const unverified =
    user && !user.emailVerified && user.providerData.some((p) => p.providerId === 'password');

  if (user && !unverified) {
    const other = route.startsWith('/u/') ? route.slice(3) : null;
    return (
      <Shell>
        {other ? <UserPage key={other} id={encodeURIComponent(other)} uid={user.uid} /> : route === '/me' ? <ProfilePage user={user} /> : <FeedPage uid={user.uid} />}
      </Shell>
    );
  }

  return <AuthLayout>{user ? <VerifyEmail user={user} /> : <AuthPage />}</AuthLayout>;
}
