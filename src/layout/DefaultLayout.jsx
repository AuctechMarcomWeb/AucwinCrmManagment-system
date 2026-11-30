import React, { useEffect, useContext } from 'react'
import { AppContent, AppSidebar, AppFooter, AppHeader } from '../components'
import { getRequest } from '../Helpers'
import { useNavigate } from 'react-router-dom'
import { deleteCookie } from '../Hooks/cookie'
import { AppContext } from '../Context/AppContext'
import { useRoles } from '../Context/AuthContext'
import { COOKIE_NAME as COOKIE } from '../Helpers'

const DefaultLayout = () => {
  const navigate    = useNavigate()
  const { setUser } = useContext(AppContext)
  const { setRole } = useRoles()

  useEffect(() => {
    const saved = localStorage.getItem('aucwin_crm_user')
    if (!saved) { navigate('/login'); return }

    getRequest('auth/me')
      .then((res) => {
        const profile = res?.data?.data || res?.data
        setUser(profile)
        setRole(profile?.role)
      })
      .catch((err) => {
        if (err?.response?.status === 401) {
          deleteCookie(COOKIE)
          localStorage.removeItem('aucwin_crm_user')
          navigate('/login')
        }
      })
  }, [])

  return (
    <div>
      <AppSidebar />
      <div className="wrapper d-flex flex-column min-vh-100" style={{ position: 'relative', zIndex: 1 }}>
        <AppHeader />
        <div className="body flex-grow-1">
          <AppContent />
        </div>
        <AppFooter />
      </div>
    </div>
  )
}

export default DefaultLayout
