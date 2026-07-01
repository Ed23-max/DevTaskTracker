import {
  LayoutDashboard,
  FolderKanban,
  Boxes,
  CheckSquare,
  Columns3,
  ListTodo,
  Timer,
  Map,
  Milestone,
  Users,
  UsersRound,
  BarChart3,
  Bell,
  Settings,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  /** Group heading this item belongs to. */
  section: string;
  /** Optional permission required for this item to render in the sidebar. */
  permission?: string;
}

export const navItems: NavItem[] = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, section: 'Overview' },
  {
    label: 'Workspaces',
    to: '/workspaces',
    icon: Boxes,
    section: 'Overview',
    permission: 'DevTracker.Hierarchy.Workspaces',
  },
  { label: 'Projects', to: '/projects', icon: FolderKanban, section: 'Delivery' },
  { label: 'Work Items', to: '/work-items', icon: CheckSquare, section: 'Delivery' },
  { label: 'Board', to: '/board', icon: Columns3, section: 'Delivery' },
  { label: 'Backlog', to: '/backlog', icon: ListTodo, section: 'Delivery' },
  { label: 'Sprints', to: '/sprints', icon: Timer, section: 'Delivery' },
  {
    label: 'Roadmap',
    to: '/roadmap',
    icon: Map,
    section: 'Delivery',
    permission: 'DevTracker.Agile.Roadmaps',
  },
  {
    label: 'Planning',
    to: '/planning',
    icon: Milestone,
    section: 'Delivery',
    permission: 'DevTracker.Agile.Milestones',
  },
  { label: 'Standups', to: '/standups', icon: Users, section: 'Collaboration' },
  {
    label: 'Teams',
    to: '/teams',
    icon: UsersRound,
    section: 'Collaboration',
    permission: 'DevTracker.Organization.Teams',
  },
  { label: 'Notifications', to: '/notifications', icon: Bell, section: 'Collaboration' },
  {
    label: 'Reports',
    to: '/reports',
    icon: BarChart3,
    section: 'Insights',
    permission: 'DevTracker.Engagement.Reports',
  },
  {
    label: 'Administration',
    to: '/admin',
    icon: ShieldCheck,
    section: 'System',
    permission: 'DevTracker.Access.ManageRoles',
  },
  { label: 'Settings', to: '/settings', icon: Settings, section: 'System' },
];

/** Ordered unique section names, derived from navItems. */
export const navSections = navItems.reduce<string[]>((acc, item) => {
  if (!acc.includes(item.section)) acc.push(item.section);
  return acc;
}, []);
