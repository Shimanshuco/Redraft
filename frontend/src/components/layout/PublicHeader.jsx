import { LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui';
import { Logo } from './Logo';
import { SignOutButton } from './SignOutButton';

// Guests see "Sign in". Signed in people see "Dashboard" and "Sign out" instead.
export function PublicHeader() {
  const { user, checking } = useAuth();
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
      <Logo />
      <nav aria-label="Main" className="flex min-h-11 gap-3">
        {!checking && user && (
          <>
            <Button to="/dashboard" icon={LayoutDashboard}>Dashboard</Button>
            <SignOutButton />
          </>
        )}
        {!checking && !user && <Button to="/login">Sign in</Button>}
      </nav>
    </header>
  );
}
