import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { LandingPage } from './LandingPage'

export function HomeOrDashboard() {
  const { token } = useAuth()
  if (token) return <Navigate to="/dashboard" replace />
  return <LandingPage />
}
