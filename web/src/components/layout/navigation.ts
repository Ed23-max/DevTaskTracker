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
  ClipboardList,
  Gauge,
  GitCommitHorizontal,
  CalendarClock,
  FileStack,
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
  { label: 'My Work', to: '/my-work', icon: ClipboardList, section: 'Overview' },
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
  {
    label: 'Templates',
    to: '/templates',
    icon: FileStack,
    section: 'Delivery',
    permission: 'DevTracker.Templates',
  },
  { label: 'Standups', to: '/standups', icon: Users, section: 'Collaboration' },
  {
    label: 'Walkthroughs',
    to: '/walkthroughs',
    icon: CalendarClock,
    section: 'Collaboration',
    permission: 'DevTracker.Walkthroughs',
  },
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
    label: 'Management',
    to: '/management',
    icon: Gauge,
    section: 'Insights',
    permission: 'DevTracker.Engagement.Reports',
  },
  {
    label: 'Team Lead',
    to: '/team-lead',
    icon: UsersRound,
    section: 'Insights',
    permission: 'DevTracker.Hierarchy.ViewAll',
  },
  {
    label: 'Activity Feed',
    to: '/activity',
    icon: GitCommitHorizontal,
    section: 'Insights',
    permission: 'DevTracker.Git.Commits',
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
