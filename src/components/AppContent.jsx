import React, { Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { CContainer, CSpinner } from '@coreui/react'
import routes from '../routes'
import ProtectedRoute from './ProtectedRoute'

const AppContent = () => (
  <div style={{ backgroundColor: '#F7F7F7' }} className="p-4">
    <Suspense fallback={<CSpinner color="primary" />}>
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
  </div>
)

export default React.memo(AppContent)
