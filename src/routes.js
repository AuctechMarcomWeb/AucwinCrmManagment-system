import React from 'react'

const Dashboard           = React.lazy(() => import('./views/dashboard/Dashboard'))

/* CRM Management */
const CrmListing          = React.lazy(() => import('./views/Features/CrmManagement/CrmListing'))
const CrmDetails          = React.lazy(() => import('./views/Features/CrmManagement/CrmDetails/CrmDetails'))

/* Leads & Registrations */
const LeadsListing        = React.lazy(() => import('./views/Features/Leads/LeadsListing'))

/* Subscription Plans */
const SubscriptionPlan    = React.lazy(() => import('./views/Features/SubscriptionPlan/SubscriptionPlan'))

/* Free Trial Packages */
const FreeTrialPackages   = React.lazy(() => import('./views/Features/FreeTrialPackages/FreeTrialPackages'))

/* Subscription History */
const SubscriptionHistory = React.lazy(() => import('./views/Features/SubscriptionHistory/SubscriptionHistory'))

/* Reports */
const BillingReport          = React.lazy(() => import('./views/Features/Reports/BillingReport'))
const CompanyBillingReport   = React.lazy(() => import('./views/Features/Reports/CompanyBillingReport'))
const OverdueReport          = React.lazy(() => import('./views/Features/Reports/OverdueReport'))
const CollectionSummaryReport= React.lazy(() => import('./views/Features/Reports/CollectionSummaryReport'))
const PlanDistributionReport = React.lazy(() => import('./views/Features/Reports/PlanDistributionReport'))

/* Help & Support */
const HelpSupport         = React.lazy(() => import('./views/Features/HelpSupport/HelpSupport'))

/* FAQ */
const FAQListing          = React.lazy(() => import('./views/Features/FAQ/FAQListing'))

/* Contact Inquiries */
const ContactInquiries    = React.lazy(() => import('./views/Features/ContactInquiries/ContactInquiries'))

/* Newsletter */
const Newsletter          = React.lazy(() => import('./views/Features/Newsletter/NewsletterSubscribers'))

/* Legacy */
const HomeListing         = React.lazy(() => import('./views/Features/HomeManagement/HomeListing'))

const routes = [
  { path: '/dashboard',                    name: 'Dashboard',             element: Dashboard            },
  { path: '/app-management/listing',       name: 'CRM Management',        element: CrmListing           },
  { path: '/app-management/details/:id',   name: 'CRM Details',           element: CrmDetails           },
  { path: '/leads-registrations',          name: 'Leads & Registrations', element: LeadsListing         },
  { path: '/leads',                        name: 'Leads',                 element: LeadsListing         },
  { path: '/subscription-plans',           name: 'Subscription Plans',    element: SubscriptionPlan     },
  { path: '/free-trial',                   name: 'Free Trial Packages',   element: FreeTrialPackages    },
  { path: '/free-trial-packages',          name: 'Free Trial Packages',   element: FreeTrialPackages    },
  { path: '/subscription-history',         name: 'Subscription History',  element: SubscriptionHistory  },
  { path: '/reports/billing',              name: 'Billing Report',        element: BillingReport        },
  { path: '/reports/crm',                  name: 'Company-wise Report',   element: CompanyBillingReport },
  { path: '/reports/overdue',              name: 'Overdue Payments',      element: OverdueReport        },
  { path: '/reports/collection-summary',   name: 'Collection Summary',    element: CollectionSummaryReport },
  { path: '/reports/plan-distribution',    name: 'Plan Distribution',     element: PlanDistributionReport  },
  { path: '/help-support',                 name: 'Help & Support',        element: HelpSupport          },
  { path: '/support',                      name: 'Help & Support',        element: HelpSupport          },
  { path: '/faq',                          name: 'FAQ',                   element: FAQListing           },
  { path: '/contact-inquiries',            name: 'Contact Inquiries',     element: ContactInquiries     },
  { path: '/newsletter',                   name: 'Newsletter',            element: Newsletter           },
  { path: '/home-management/listing',      name: 'Home Management',       element: HomeListing          },
]

export default routes
