import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('aqi_token') || null)
  const [user,  setUser]  = useState(JSON.parse(localStorage.getItem('aqi_user') || 'null'))

  const saveAuth = (token, user) => {
  localStorage.setItem('aqi_token', token)
  localStorage.setItem('aqi_user', JSON.stringify(user))
  setToken(token)
  setUser(user)

  }

  const logout = () => {
    localStorage.removeItem('aqi_token')
    localStorage.removeItem('aqi_user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ token, user, saveAuth, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)