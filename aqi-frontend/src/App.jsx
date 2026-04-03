import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import LoginPage   from './pages/LoginPage'
import SignupPage  from './pages/SignupPage'
import Dashboard   from './pages/Dashboard'
import HistoryPage from './pages/HistoryPage'
import ComparePage from './pages/ComparePage'
import ProfilePage from './pages/ProfilePage'

const Private = ({ children }) => {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login"     element={<LoginPage />} />
      <Route path="/signup"    element={<SignupPage />} />
      <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
      <Route path="/history"   element={<Private><HistoryPage /></Private>} />
      <Route path="/compare"   element={<Private><ComparePage /></Private>} />
      <Route path="/profile"   element={<Private><ProfilePage /></Private>} />
      <Route path="*"          element={<Navigate to="/login" replace />} />
    </Routes>
  )
}