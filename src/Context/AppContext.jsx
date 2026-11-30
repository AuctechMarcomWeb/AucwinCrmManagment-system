import React, { createContext, useContext, useEffect, useState } from 'react'

export const AppContext = createContext()

export const AppProvider = ({ children }) => {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)   // true until localStorage checked

  useEffect(() => {
    const stored = localStorage.getItem('aucwin_crm_user')
    if (stored) {
      try { setUser(JSON.parse(stored)) } catch { /* ignore bad JSON */ }
    }
    setLoading(false)
  }, [])

  return (
    <AppContext.Provider value={{ user, setUser, loading }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => useContext(AppContext)
