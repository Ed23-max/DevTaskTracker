import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Menu,
  Moon,
  Search,
  Sun,
  LogOut,
  User as UserIcon,
  Settings as SettingsIcon,
  Command as CommandIcon,
} from 'lucide-react';
import {
  Avatar,
  Dropdown,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
} from '@/components/ui';
import { useTheme } from '@/providers/theme-context';
import { useAuth } from '@/features/auth/auth-context';

interface TopbarProps {
  onOpenMobileNav: () => void;
  onOpenCommandPalette: () => void;
}

export function Topbar({ onOpenMobileNav, onOpenCommandPalette }: TopbarProps) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-surface/80 px-4 backdrop-blur-md">
      <button
        onClick={onOpenMobileNav}
        className="rounded-md p-2 text-muted-foreground hover:bg-surface-hover hover:text-foreground lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Global search / command trigger */}
      <button
        onClick={onOpenCommandPalette}
        className="group flex h-9 w-full max-w-md items-center gap-2 rounded-md border border-border bg-background px-3 text-sm text-muted-foreground transition-colors hover:border-primary/40"
      >
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left">Search or jump to...</span>
        <kbd className="hidden items-center gap-0.5 rounded border border-border px-1.5 py-0.5 text-[10px] font-medium sm:inline-flex">
          <CommandIcon className="h-2.5 w-2.5" />K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-1">
        <button
          onClick={onOpenCommandPalette}
          className="rounded-md p-2 text-muted-foreground hover:bg-surface-hover hover:text-foreground sm:hidden"
          aria-label="Open command palette"
        >
          <CommandIcon className="h-5 w-5" />
        </button>

        <button
          className="relative rounded-md p-2 text-muted-foreground hover:bg-surface-hover hover:text-foreground"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary ring-2 ring-surface" />
        </button>

        <button
          onClick={toggleTheme}
          className="rounded-md p-2 text-muted-foreground hover:bg-surface-hover hover:text-foreground"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </button>

        <Dropdown
          trigger={({ toggle }) => (
            <button
              onClick={toggle}
              className="ml-1 flex items-center gap-2 rounded-md p-1 pr-2 transition-colors hover:bg-surface-hover"
              aria-label="User menu"
            >
              <Avatar name={user?.name || user?.userName} size="sm" />
              <span className="hidden text-sm font-medium text-foreground sm:inline">
                {user?.name || user?.userName || 'Account'}
              </span>
            </button>
          )}
        >
          {({ close }) => (
            <>
              <DropdownLabel>
                <div className="font-medium text-foreground">
                  {user?.name || user?.userName}
                </div>
                <div className="truncate text-xs text-muted-foreground">
                  {user?.email || 'Signed in'}
                </div>
              </DropdownLabel>
              <DropdownSeparator />
              <DropdownItem
                onClick={() => {
                  close();
                  navigate('/settings');
                }}
              >
                <UserIcon className="h-4 w-4" /> Profile
              </DropdownItem>
              <DropdownItem
                onClick={() => {
                  close();
                  navigate('/settings');
                }}
              >
                <SettingsIcon className="h-4 w-4" /> Settings
              </DropdownItem>
              <DropdownSeparator />
              <DropdownItem
                className="text-danger hover:bg-danger/10"
                onClick={() => {
                  close();
                  logout();
                }}
              >
                <LogOut className="h-4 w-4" /> Sign out
              </DropdownItem>
            </>
          )}
        </Dropdown>
      </div>
    </header>
  );
}
