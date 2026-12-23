import { NavLink } from 'react-router';
import { CalendarDays, FileText, History, LayoutDashboard, PenLine, Rss, Send, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/labels';
import { Avatar } from '../ui';
import { Logo } from './Logo';
import { SignOutButton } from './SignOutButton';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/sources', label: 'Sources', icon: Rss },
  { to: '/posts', label: 'Collected posts', icon: FileText },
  { to: '/review', label: 'Review', icon: PenLine },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/history', label: 'History', icon: History },
  { to: '/destinations', label: 'Destinations', icon: Send, adminOnly: true },
  { to: '/users', label: 'Users', icon: Users, adminOnly: true },
];

export function Sidebar({ onNavigate }) {
  const { user, isAdmin } = useAuth();
  return (
    <div className="flex h-full flex-col bg-ink p-4 text-white">
      <div className="px-2 py-2"><Logo light /></div>
      <nav aria-label="Main" className="mt-6 flex-1 space-y-1 overflow-y-auto">
        {LINKS.filter((link) => isAdmin || !link.adminOnly).map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex min-h-11 items-center gap-3 rounded-md px-3 font-semibold outline-white
               ${isActive ? 'bg-pencil text-ink' : 'text-white/85 hover:bg-white/10'}`}
          >
            <Icon size={20} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-4 border-t border-white/20 pt-4">
        <div className="mb-3 flex items-center gap-3">
          <Avatar name={user.name} />
          <div className="min-w-0">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="text-sm text-white/75">{ROLES[user.role]}</p>
          </div>
        </div>
        <SignOutButton className="w-full" />
      </div>
    </div>
  );
}
