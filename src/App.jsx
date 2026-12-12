import React, { Suspense } from 'react'
import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { CSpinner } from '@coreui/react'
import { ConfigProvider } from 'antd'
import { Toaster } from 'react-hot-toast'
import { AppProvider } from './Context/AppContext'
import { RolesProvider } from './Context/AuthContext'
import ScrollToTop from './components/ScrollToTop'
import ProtectedRoute from './components/ProtectedRoute'
import './scss/style.scss'
import './App.css'

/* Layout */
const DefaultLayout = React.lazy(() => import('./layout/DefaultLayout'))

/* Auth pages */
const Login   = React.lazy(() => import('./views/pages/login/Login'))
const Page404 = React.lazy(() => import('./views/pages/page404/Page404'))
const Page500 = React.lazy(() => import('./views/pages/page500/Page500'))

/* Feature pages */
const Dashboard           = React.lazy(() => import('./views/dashboard/Dashboard'))
const CrmListing          = React.lazy(() => import('./views/Features/CrmManagement/CrmListing'))
const CrmDetails          = React.lazy(() => import('./views/Features/CrmManagement/CrmDetails/CrmDetails'))
const UsersRegistry       = React.lazy(() => import('./views/Features/CrmManagement/UsersRegistry'))
const EmailRegistry       = React.lazy(() => import('./views/Features/CrmManagement/EmailRegistry'))
const LeadsListing        = React.lazy(() => import('./views/Features/Leads/LeadsListing'))
const SubscriptionPlan    = React.lazy(() => import('./views/Features/SubscriptionPlan/SubscriptionPlan'))
const FreeTrialPackages   = React.lazy(() => import('./views/Features/FreeTrialPackages/FreeTrialPackages'))
const SubscriptionHistory = React.lazy(() => import('./views/Features/SubscriptionHistory/SubscriptionHistory'))
const BillingReport          = React.lazy(() => import('./views/Features/Reports/BillingReport'))
const CompanyBillingReport   = React.lazy(() => import('./views/Features/Reports/CompanyBillingReport'))
const OverdueReport          = React.lazy(() => import('./views/Features/Reports/OverdueReport'))
const CollectionSummaryReport= React.lazy(() => import('./views/Features/Reports/CollectionSummaryReport'))
const PlanDistributionReport = React.lazy(() => import('./views/Features/Reports/PlanDistributionReport'))
const HelpSupport         = React.lazy(() => import('./views/Features/HelpSupport/HelpSupport'))
const FAQListing          = React.lazy(() => import('./views/Features/FAQ/FAQListing'))
const ContactInquiries    = React.lazy(() => import('./views/Features/ContactInquiries/ContactInquiries'))
const Newsletter          = React.lazy(() => import('./views/Features/Newsletter/NewsletterSubscribers'))

/* Ant Design theme — teal + navy */
const antTheme = {
  token: {
    colorPrimary:       '#12ACA2',
    colorPrimaryHover:  '#0B857D',
    colorPrimaryActive: '#09766F',
    colorLink:          '#12ACA2',
    fontFamily: '"Manrope", "Inter", -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize:    13,
    borderRadius: 8,
  },
  components: {
    Button:     { colorPrimary: '#0F2F58', colorPrimaryHover: '#173D6E', primaryColor: '#ffffff' },
    Table:      { headerBg: '#f8fafc', headerColor: '#374151', rowHoverBg: '#f0fdf9', fontSize: 13 },
    Select:     { colorPrimary: '#12ACA2' },
    Pagination: { colorPrimary: '#12ACA2' },
    Switch:     { colorPrimary: '#12ACA2' },
    Input:      { colorPrimary: '#12ACA2', activeBorderColor: '#12ACA2' },
    Tabs:       { inkBarColor: '#12ACA2', itemActiveColor: '#12ACA2', itemSelectedColor: '#12ACA2' },
  },
}

const Spin = () => (
  <div className="flex items-center justify-center min-h-screen">
    <CSpinner color="primary" variant="grow" />
  </div>
)

const App = () => (
  <ConfigProvider theme={antTheme}>
    <AppProvider>
      <RolesProvider>
        <Toaster position="bottom-right" toastOptions={{ style: { fontSize: 13, fontFamily: 'Manrope, Inter, sans-serif' } }} />
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<Spin />}>
            <Routes>
              {/* Public */}
              <Route path="/login" element={<Login />} />
              <Route path="/404"   element={<Page404 />} />
              <Route path="/500"   element={<Page500 />} />

              {/* Protected — inside DefaultLayout (Outlet) */}
              <Route path="/" element={<DefaultLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />

                <Route path="dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

                <Route path="app-management/listing"     element={<ProtectedRoute><CrmListing /></ProtectedRoute>} />
                <Route path="app-management/details/:id" element={<ProtectedRoute><CrmDetails /></ProtectedRoute>} />
                <Route path="app-management/users-registry" element={<ProtectedRoute><UsersRegistry /></ProtectedRoute>} />
                <Route path="app-management/email-registry" element={<ProtectedRoute><EmailRegistry /></ProtectedRoute>} />

                <Route path="leads-registrations" element={<ProtectedRoute><LeadsListing /></ProtectedRoute>} />
                <Route path="leads"               element={<ProtectedRoute><LeadsListing /></ProtectedRoute>} />

                <Route path="subscription-plans"  element={<ProtectedRoute><SubscriptionPlan /></ProtectedRoute>} />
                <Route path="free-trial"          element={<ProtectedRoute><FreeTrialPackages /></ProtectedRoute>} />
                <Route path="free-trial-packages" element={<ProtectedRoute><FreeTrialPackages /></ProtectedRoute>} />
                <Route path="subscription-history" element={<ProtectedRoute><SubscriptionHistory /></ProtectedRoute>} />

                <Route path="reports/billing"            element={<ProtectedRoute><BillingReport /></ProtectedRoute>} />
                <Route path="reports/crm"                element={<ProtectedRoute><CompanyBillingReport /></ProtectedRoute>} />
                <Route path="reports/overdue"            element={<ProtectedRoute><OverdueReport /></ProtectedRoute>} />
                <Route path="reports/collection-summary" element={<ProtectedRoute><CollectionSummaryReport /></ProtectedRoute>} />
                <Route path="reports/plan-distribution"  element={<ProtectedRoute><PlanDistributionReport /></ProtectedRoute>} />

                <Route path="help-support"      element={<ProtectedRoute><HelpSupport /></ProtectedRoute>} />
                <Route path="support"           element={<ProtectedRoute><HelpSupport /></ProtectedRoute>} />
                <Route path="faq"               element={<ProtectedRoute><FAQListing /></ProtectedRoute>} />
                <Route path="contact-inquiries" element={<ProtectedRoute><ContactInquiries /></ProtectedRoute>} />
                <Route path="newsletter"        element={<ProtectedRoute><Newsletter /></ProtectedRoute>} />

                <Route path="*" element={<Navigate to="dashboard" replace />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </RolesProvider>
    </AppProvider>
  </ConfigProvider>
)

export default App
