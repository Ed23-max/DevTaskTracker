import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ModulePlaceholderPage } from '@/pages/ModulePlaceholderPage';
import { navItems } from '@/components/layout/navigation';

import { WorkspacesPage } from '@/pages/WorkspacesPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';
import { WorkItemsPage } from '@/pages/WorkItemsPage';
import { BoardPage } from '@/pages/BoardPage';
import { BacklogPage } from '@/pages/BacklogPage';
import { SprintsPage } from '@/pages/SprintsPage';
import { RoadmapPage } from '@/pages/RoadmapPage';
import { StandupsPage } from '@/pages/StandupsPage';
import { TeamsPage } from '@/pages/TeamsPage';
import { ReportsPage } from '@/pages/ReportsPage';

/** Build a placeholder route element for a given nav item (used where no page exists yet). */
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
          { path: 'workspaces', element: <WorkspacesPage /> },
          { path: 'projects', element: <ProjectsPage /> },
          { path: 'projects/:id', element: <ProjectDetailPage /> },
          { path: 'work-items', element: <WorkItemsPage /> },
          { path: 'board', element: <BoardPage /> },
          { path: 'backlog', element: <BacklogPage /> },
          { path: 'sprints', element: <SprintsPage /> },
          { path: 'roadmap', element: <RoadmapPage /> },
          { path: 'standups', element: <StandupsPage /> },
          { path: 'teams', element: <TeamsPage /> },
          { path: 'reports', element: <ReportsPage /> },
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
