import React from 'react'
import { CNavGroup, CNavItem } from '@coreui/react'
import { MdOutlineDashboard } from 'react-icons/md'
import {
  Layers,
  UserPlus,
  BarChart2,
  HelpCircle,
  MessageSquare,
  Bell,
  Gift,
  History,
  Building2,
  Users,
  Mail,
} from 'lucide-react'

const iconStyle = { fontSize: '20px' }
const yellow = 'text-[#fabf22]'

const useNav = () => [
  {
    component: CNavItem,
    name: 'Admin Dashboard',
    to: '/dashboard',
    icon: <MdOutlineDashboard className={`me-3 ${yellow}`} style={iconStyle} />,
  },
  {
    component: CNavItem,
    name: 'CRM Management',
    to: '/app-management/listing',
    icon: <Building2 className={`me-3 ${yellow}`} style={iconStyle} />,
  },
  {
    component: CNavItem,
    name: 'Email Registry',
    to: '/app-management/email-registry',
    icon: <Mail className={`me-3 ${yellow}`} style={iconStyle} />,
  },
  {
    component: CNavItem,
    name: 'Users Registry',
    to: '/app-management/users-registry',
    icon: <Users className={`me-3 ${yellow}`} style={iconStyle} />,
  },
  {
    component: CNavItem,
    name: 'Leads & Registrations',
    to: '/leads-registrations',
    icon: <UserPlus className={`me-3 ${yellow}`} style={iconStyle} />,
  },
  {
    component: CNavItem,
    name: 'Subscription Plans',
    to: '/subscription-plans',
    icon: <Layers className={`me-3 ${yellow}`} style={iconStyle} />,
  },
  {
    component: CNavItem,
    name: 'Free Trial Packages',
    to: '/free-trial',
    icon: <Gift className={`me-3 ${yellow}`} style={iconStyle} />,
  },
  {
    component: CNavItem,
    name: 'Subscription History',
    to: '/subscription-history',
    icon: <History className={`me-3 ${yellow}`} style={iconStyle} />,
  },
  {
    component: CNavGroup,
    name: 'Reports',
    icon: <BarChart2 className={`me-3 ${yellow}`} style={iconStyle} />,
    items: [
      { component: CNavItem, name: 'Billing Report',       to: '/reports/billing'            },
      { component: CNavItem, name: 'CRM-wise Report',      to: '/reports/crm'                },
      { component: CNavItem, name: 'Overdue Payments',     to: '/reports/overdue'            },
      { component: CNavItem, name: 'Collection Summary',   to: '/reports/collection-summary' },
      { component: CNavItem, name: 'Plan Distribution',    to: '/reports/plan-distribution'  },
    ],
  },
  {
    component: CNavItem,
    name: 'Help & Support',
    to: '/help-support',
    icon: <HelpCircle className={`me-3 ${yellow}`} style={iconStyle} />,
  },
  {
    component: CNavItem,
    name: 'FAQ',
    to: '/faq',
    icon: <HelpCircle className={`me-3 ${yellow}`} style={iconStyle} />,
  },
  {
    component: CNavItem,
    name: 'Contact Inquiries',
    to: '/contact-inquiries',
    icon: <MessageSquare className={`me-3 ${yellow}`} style={iconStyle} />,
  },
  {
    component: CNavItem,
    name: 'Newsletter',
    to: '/newsletter',
    icon: <Bell className={`me-3 ${yellow}`} style={iconStyle} />,
  },
]

export default useNav
