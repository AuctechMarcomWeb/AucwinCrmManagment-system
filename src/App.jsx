import React, { Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CSpinner } from '@coreui/react'
import { ConfigProvider } from 'antd'
import { Toaster } from 'react-hot-toast'
import { AppProvider } from './Context/AppContext'
import { RolesProvider } from './Context/AuthContext'
import ScrollToTop from './components/ScrollToTop'
import './scss/style.scss'
import './App.css'

const DefaultLayout = React.lazy(() => import('./layout/DefaultLayout'))
const Login        = React.lazy(() => import('./views/pages/login/Login'))
const Page404      = React.lazy(() => import('./views/pages/page404/Page404'))
const Page500      = React.lazy(() => import('./views/pages/page500/Page500'))

const antTheme = {
  token: {
    colorPrimary: '#0c3b73',
    colorPrimaryHover: '#0a2f5c',
    colorPrimaryActive: '#08254a',
    colorLink: '#0c3b73',
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    fontSize: 13,
    borderRadius: 6,
  },
  components: {
    Button:     { colorPrimary: '#0c3b73', colorPrimaryHover: '#0a2f5c', primaryColor: '#ffffff' },
    Table:      { headerBg: '#e5e7eb', headerColor: '#374151', rowHoverBg: '#f9fafb', fontSize: 13 },
    Select:     { colorPrimary: '#0c3b73' },
    Pagination: { colorPrimary: '#0c3b73' },
    Switch:     { colorPrimary: '#0c3b73' },
    Input:      { colorPrimary: '#0c3b73', activeBorderColor: '#0c3b73' },
    Tabs:       { inkBarColor: '#0c3b73', itemActiveColor: '#0c3b73', itemSelectedColor: '#0c3b73' },
  },
}

const App = () => (
  <ConfigProvider theme={antTheme}>
    <AppProvider>
      <RolesProvider>
        <Toaster />
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<div className="pt-3 text-center"><CSpinner color="primary" variant="grow" /></div>}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/404"   element={<Page404 />} />
              <Route path="/500"   element={<Page500 />} />
              <Route path="*"      element={<DefaultLayout />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </RolesProvider>
    </AppProvider>
  </ConfigProvider>
)

export default App
