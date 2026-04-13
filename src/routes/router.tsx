import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '../components/layout/AppLayout'
import { AdminRoute } from '../components/routing/AdminRoute'
import { ProtectedRoute } from '../components/routing/ProtectedRoute'
import { AdminUsersPage } from '../pages/AdminUsersPage'
import { BoardPage } from '../pages/BoardPage'
import { DashboardPage } from '../pages/DashboardPage'
import { JoinBoardPage } from '../pages/JoinBoardPage'
import { HomeOrDashboard } from '../pages/HomeOrDashboard'
import { LoginPage } from '../pages/LoginPage'
import { RegisterPage } from '../pages/RegisterPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <HomeOrDashboard /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'join/:inviteToken', element: <JoinBoardPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'boards/:boardId', element: <BoardPage /> },
          {
            element: <AdminRoute />,
            children: [{ path: 'admin/users', element: <AdminUsersPage /> }],
          },
        ],
      },
    ],
  },
])

