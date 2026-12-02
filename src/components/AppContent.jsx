import React, { Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { CSpinner } from '@coreui/react'
import routes from '../routes'
import ProtectedRoute from './ProtectedRoute'

const AppContent = () => (
  <Suspense fallback={<div className="flex items-center justify-center py-20"><CSpinner color="primary" /></div>}>
    <Routes>
      {routes.map((route, idx) =>
        route.element ? (
          <Route
            key={idx}
            path={route.path}
            name={route.name}
            element={
              <ProtectedRoute>
                <route.element />
              </ProtectedRoute>
            }
          />
        ) : null,
      )}
      <Route path="/" element={<Navigate to="dashboard" replace />} />
    </Routes>
  </Suspense>
)

export default React.memo(AppContent)
