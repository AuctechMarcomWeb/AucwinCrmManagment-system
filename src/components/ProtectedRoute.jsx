import { Navigate } from 'react-router-dom'
import { useContext } from 'react'
import { AppContext } from '../Context/AppContext'
import { CSpinner } from '@coreui/react'

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AppContext)

  // localStorage check ho raha hai — wait karo
  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '60vh' }}>
        <CSpinner color="primary" />
      </div>
    )
  }

  if (!user) return <Navigate to="/login" replace />

  return children
}

export default ProtectedRoute
