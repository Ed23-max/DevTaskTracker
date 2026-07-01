import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/features/auth/ProtectedRoute';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

import { WorkspacesPage } from '@/pages/WorkspacesPage';
import { WorkspaceDetailPage } from '@/pages/WorkspaceDetailPage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { ProjectDetailPage } from '@/pages/ProjectDetailPage';
import { WorkItemsPage } from '@/pages/WorkItemsPage';
import { BoardPage } from '@/pages/BoardPage';
import { BacklogPage } from '@/pages/BacklogPage';
import { SprintsPage } from '@/pages/SprintsPage';
import { RoadmapPage } from '@/pages/RoadmapPage';
import { PlanningPage } from '@/pages/PlanningPage';
import { StandupsPage } from '@/pages/StandupsPage';
import { TeamsPage } from '@/pages/TeamsPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { NotificationsPage } from '@/pages/NotificationsPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { AdminPage } from '@/pages/AdminPage';
import { AcceptInvitationPage } from '@/pages/AcceptInvitationPage';
import { ManagementDashboardPage } from '@/pages/ManagementDashboardPage';
import { MyWorkPage } from '@/pages/MyWorkPage';
import { TeamLeadPage } from '@/pages/TeamLeadPage';
import { WalkthroughsPage } from '@/pages/WalkthroughsPage';
import { ActivityFeedPage } from '@/pages/ActivityFeedPage';
import { TemplatesPage } from '@/pages/TemplatesPage';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    // Public, unauthenticated invitation-accept landing.
    path: '/accept',
    element: <AcceptInvitationPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: 'workspaces', element: <WorkspacesPage /> },
          { path: 'workspaces/:id', element: <WorkspaceDetailPage /> },
          { path: 'projects', element: <ProjectsPage /> },
          { path: 'projects/:id', element: <ProjectDetailPage /> },
          { path: 'work-items', element: <WorkItemsPage /> },
          { path: 'board', element: <BoardPage /> },
          { path: 'backlog', element: <BacklogPage /> },
          { path: 'sprints', element: <SprintsPage /> },
          { path: 'roadmap', element: <RoadmapPage /> },
          { path: 'planning', element: <PlanningPage /> },
          { path: 'standups', element: <StandupsPage /> },
          { path: 'teams', element: <TeamsPage /> },
          { path: 'reports', element: <ReportsPage /> },
          { path: 'management', element: <ManagementDashboardPage /> },
          { path: 'my-work', element: <MyWorkPage /> },
          { path: 'team-lead', element: <TeamLeadPage /> },
          { path: 'walkthroughs', element: <WalkthroughsPage /> },
          { path: 'activity', element: <ActivityFeedPage /> },
          { path: 'templates', element: <TemplatesPage /> },
          { path: 'notifications', element: <NotificationsPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: 'profile', element: <ProfilePage /> },
          { path: 'admin', element: <AdminPage /> },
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
