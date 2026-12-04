import React, { createContext, useContext, useEffect, useState } from 'react'
import Cookies from 'js-cookie'

export const AppContext = createContext()

const COOKIE_NAME = 'aucwin_crm_admin'
const STORAGE_KEY = 'aucwin_crm_user'

export const AppProvider = ({ children }) => {
  const [user, setUser]       = useState(null)
  const [loading, setLoading] = useState(true)   // true until check complete

  useEffect(() => {
    // Auto-login: Check both token AND user
    const token       = Cookies.get(COOKIE_NAME)
    const storedUser  = localStorage.getItem(STORAGE_KEY)

    console.log('🔐 Auto-login check:', { 
      hasToken: !!token, 
      hasStoredUser: !!storedUser,
      token: token ? `${token.substring(0, 20)}...` : 'none'
    })

    // Both must exist for auto-login
    if (token && storedUser) {
      try {
        const parsed = JSON.parse(storedUser)
        setUser(parsed)
        console.log('✅ Auto-login successful:', parsed.email)
      } catch (err) {
        console.error('❌ Invalid stored user JSON:', err)
        localStorage.removeItem(STORAGE_KEY)
      }
    } else {
      // Token missing or user missing — clear everything
      if (!token) console.log('⚠️ No token found, clearing localStorage')
      if (!storedUser) console.log('⚠️ No stored user, clearing cookies')
      
      localStorage.removeItem(STORAGE_KEY)
      Cookies.remove(COOKIE_NAME)
      setUser(null)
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
