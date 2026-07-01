import { useNavigate } from 'react-router-dom';
import { Command } from 'cmdk';
import { Search } from 'lucide-react';
import { Modal } from '@/components/ui';
import { navItems, navSections } from './navigation';
import { useTheme } from '@/providers/theme-context';
import { Moon, Sun } from 'lucide-react';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const run = (fn: () => void) => {
    fn();
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} bare className="max-w-xl p-0">
      <Command
        className="overflow-hidden rounded-xl"
        loop
        // Simple fuzzy filtering provided by cmdk.
      >
        <div className="flex items-center gap-2 border-b border-border px-4">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Command.Input
            autoFocus
            placeholder="Search actions and pages..."
            className="h-12 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded border border-border px-1.5 py-0.5 text-[10px] text-muted-foreground">
            ESC
          </kbd>
        </div>
        <Command.List className="max-h-80 overflow-y-auto scrollbar-thin p-2">
          <Command.Empty className="py-8 text-center text-sm text-muted-foreground">
            No results found.
          </Command.Empty>

          {navSections.map((section) => (
            <Command.Group
              key={section}
              heading={section}
              className="px-1 py-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1"
            >
              {navItems
                .filter((i) => i.section === section)
                .map((item) => (
                  <Command.Item
                    key={item.to}
                    value={`${item.label} ${item.section}`}
                    onSelect={() => run(() => navigate(item.to))}
                    className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm text-foreground data-[selected=true]:bg-surface-hover"
                  >
                    <item.icon className="h-4 w-4 text-muted-foreground" />
                    <span>{item.label}</span>
                  </Command.Item>
                ))}
            </Command.Group>
          ))}

          <Command.Group
            heading="Preferences"
            className="px-1 py-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground"
          >
            <Command.Item
              value="toggle theme dark light mode"
              onSelect={() => run(toggleTheme)}
              className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm text-foreground data-[selected=true]:bg-surface-hover"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Moon className="h-4 w-4 text-muted-foreground" />
              )}
              <span>Switch to {theme === 'dark' ? 'light' : 'dark'} theme</span>
            </Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </Modal>
  );
}
