import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ModulePlaceholderPage } from '@/pages/ModulePlaceholderPage';
import { navItems } from '@/components/layout/navigation';

/** Build a placeholder route element for a given nav item. */
function placeholder(label: string, description: string) {
  const item = navItems.find((n) => n.label === label)!;
  return (
    <ModulePlaceholderPage
      title={label}
      description={description}
      icon={item.icon}
    />
  );
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          {
            path: 'workspaces',
            element: placeholder(
              'Workspaces',
              'Organize teams and projects into isolated workspaces.',
            ),
          },
          {
            path: 'projects',
            element: placeholder(
              'Projects',
              'Plan, track, and ship your development projects.',
            ),
          },
          {
            path: 'board',
            element: placeholder(
              'Board',
              'Visualize work in progress across your team.',
            ),
          },
          {
            path: 'backlog',
            element: placeholder(
              'Backlog',
              'Prioritize and refine upcoming work items.',
            ),
          },
          {
            path: 'sprints',
            element: placeholder(
              'Sprints',
              'Plan iterations and track sprint velocity.',
            ),
          },
          {
            path: 'roadmap',
            element: placeholder(
              'Roadmap',
              'Map out your long-term delivery timeline.',
            ),
          },
          {
            path: 'standups',
            element: placeholder(
              'Standups',
              'Async daily updates and blockers for your team.',
            ),
          },
          {
            path: 'teams',
            element: placeholder(
              'Teams',
              'Manage members, roles, and team capacity.',
            ),
          },
          {
            path: 'reports',
            element: placeholder(
              'Reports',
              'Insights, burndown charts, and delivery analytics.',
            ),
          },
          {
            path: 'settings',
            element: placeholder(
              'Settings',
              'Configure your account, workspace, and integrations.',
            ),
          },
        ],
      },
    ],
  },
  {
    path: '/404',
    element: <NotFoundPage />,
  },
  {
    path: '*',
    element: <Navigate to="/404" replace />,
  },
]);
