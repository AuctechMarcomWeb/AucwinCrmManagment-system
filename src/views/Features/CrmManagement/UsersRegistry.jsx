/* UsersRegistry.jsx — Full page showing all companies with their registered users & emails */
import React, { useState, useEffect } from 'react'
import { Users, Mail, Building2, Search, Loader2, Shield, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react'
import { Tag, Input, Select } from 'antd'
import toast from 'react-hot-toast'
import { getRequest } from '../../../Helpers'

const SOFTWARE_COLOR = { crm: 'blue', hr: 'green', school: 'orange' }
const SOFTWARE_LABEL = { crm: 'CRM', hr: 'HR', school: 'School' }

const ROLE_COLORS = {
  super_admin: { bg: '#FEF3C7', text: '#92400E', label: 'Super Admin' },
  admin: { bg: '#DBEAFE', text: '#1E40AF', label: 'Admin' },
  employee: { bg: '#E0E7FF', text: '#3730A3', label: 'Employee' },
}

const UsersRegistry = () => {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(false)
  const [expandedCompanies, setExpandedCompanies] = useState(new Set())
  const [searchTerm, setSearchTerm] = useState('')
  const [softwareFilter, setSoftwareFilter] = useState(null)
  const [statusFilter, setStatusFilter] = useState(null)

  useEffect(() => {
    fetchCompaniesWithUsers()
  }, [])

  const fetchCompaniesWithUsers = async () => {
    setLoading(true)
    try {
      // Fetch all companies
      const res = await getRequest('platform/companies?isPagination=false')
      const companiesList = res?.data?.data?.list || res?.data?.data?.companies || res?.data?.data || []
      
      // Fetch users for each company
      const companiesWithUsers = await Promise.all(
        companiesList.map(async (company) => {
          try {
            const usersRes = await getRequest(`platform/companies/${company._id || company.id}/users`)
            const users = usersRes?.data?.data?.users || usersRes?.data?.users || []
            return { ...company, users, users_count: users.length }
          } catch (err) {
            console.error(`Failed to fetch users for ${company.name}:`, err)
            return { ...company, users: [], users_count: 0 }
          }
        })
      )

      setCompanies(companiesWithUsers)
      toast.success('Users registry loaded')
    } catch (err) {
      toast.error('Failed to load companies')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const toggleExpand = (companyId) => {
    setExpandedCompanies((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(companyId)) {
        newSet.delete(companyId)
      } else {
        newSet.add(companyId)
      }
      return newSet
    })
  }

  const expandAll = () => {
    setExpandedCompanies(new Set(filteredCompanies.map(c => c._id || c.id)))
  }

  const collapseAll = () => {
    setExpandedCompanies(new Set())
  }

  // Filter logic
  const filteredCompanies = companies.filter((company) => {
    const matchesSearch = searchTerm
      ? company.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.subdomain?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        company.users?.some(u => 
          u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          u.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : true

    const matchesSoftware = softwareFilter ? company.software === softwareFilter : true
    const matchesStatus = statusFilter !== null ? (company.is_active !== false) === statusFilter : true

    return matchesSearch && matchesSoftware && matchesStatus
  })

  const totalUsers = filteredCompanies.reduce((sum, c) => sum + (c.users_count || 0), 0)
  const activeCompanies = filteredCompanies.filter(c => c.is_active !== false).length

  return (
    <div className="min-h-screen bg-gray-50">
      
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-md">
                <Users size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Users Registry</h1>
                <p className="text-sm text-gray-500">All registered users across companies</p>
              </div>
            </div>

            <button
              onClick={fetchCompaniesWithUsers}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg text-sm font-medium transition-colors shadow-sm"
            >
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3 border border-blue-200">
              <p className="text-xs text-blue-600 font-medium mb-1">Total Companies</p>
              <p className="text-2xl font-bold text-blue-700">{filteredCompanies.length}</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-3 border border-green-200">
              <p className="text-xs text-green-600 font-medium mb-1">Active Companies</p>
              <p className="text-2xl font-bold text-green-700">{activeCompanies}</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-3 border border-purple-200">
              <p className="text-xs text-purple-600 font-medium mb-1">Total Registered Users</p>
              <p className="text-2xl font-bold text-purple-700">{totalUsers}</p>
            </div>
            <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg p-3 border border-amber-200">
              <p className="text-xs text-amber-600 font-medium mb-1">Avg Users/Company</p>
              <p className="text-2xl font-bold text-amber-700">
                {filteredCompanies.length > 0 ? (totalUsers / filteredCompanies.length).toFixed(1) : '0'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="px-6 py-4 bg-white border-b border-gray-200">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            placeholder="Search company, subdomain, email, or name..."
            prefix={<Search size={16} className="text-gray-400" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            allowClear
            className="max-w-md"
          />

          <Select
            placeholder="Software Type"
            value={softwareFilter}
            onChange={setSoftwareFilter}
            allowClear
            style={{ width: 150 }}
            options={[
              { value: 'crm', label: 'CRM' },
              { value: 'hr', label: 'HR' },
              { value: 'school', label: 'School' },
            ]}
          />

          <Select
            placeholder="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            allowClear
            style={{ width: 130 }}
            options={[
              { value: true, label: 'Active' },
              { value: false, label: 'Inactive' },
            ]}
          />

          <div className="ml-auto flex gap-2">
            <button
              onClick={expandAll}
              className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 border border-blue-200 rounded-lg transition-colors"
            >
              Expand All
            </button>
            <button
              onClick={collapseAll}
              className="px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 border border-gray-200 rounded-lg transition-colors"
            >
              Collapse All
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-gray-200">
            <Loader2 size={40} className="animate-spin text-blue-500 mb-4" />
            <p className="text-sm text-gray-500">Loading companies and users...</p>
          </div>
        ) : filteredCompanies.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-xl border border-gray-200">
            <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
              <Users size={32} className="text-gray-400" />
            </div>
            <p className="text-sm text-gray-600 font-medium">No companies found</p>
            <p className="text-xs text-gray-400 mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredCompanies.map((company) => {
              const companyId = company._id || company.id
              const isExpanded = expandedCompanies.has(companyId)
              const hasUsers = (company.users || []).length > 0

              return (
                <div
                  key={companyId}
                  className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow"
                >
                  {/* Company Header */}
                  <div
                    className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => hasUsers && toggleExpand(companyId)}
                  >
                    <div className="flex items-center justify-between gap-4">
                      {/* Left: Company Info */}
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        {/* Logo */}
                        <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-200 flex-shrink-0">
                          {company.logo ? (
                            <img src={company.logo} alt="" className="w-full h-full object-contain p-1" />
                          ) : (
                            <Building2 size={20} className="text-gray-400" />
                          )}
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-base font-semibold text-gray-800 truncate">{company.name}</h3>
                            <Tag color={SOFTWARE_COLOR[company.software || 'crm']} className="text-xs">
                              {SOFTWARE_LABEL[company.software || 'crm']}
                            </Tag>
                            {company.is_active !== false ? (
                              <span className="inline-flex items-center gap-1 text-xs text-green-600 font-medium">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>
                                Active
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs text-gray-400 font-medium">
                                <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                                Inactive
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-4 text-xs text-gray-500">
                            {company.subdomain && (
                              <span className="font-mono bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
                                {company.subdomain}
                              </span>
                            )}
                            {company.email && (
                              <span className="flex items-center gap-1">
                                <Mail size={12} />
                                {company.email}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Users Count & Expand */}
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="text-right">
                          <p className="text-xs text-gray-500">Registered Users</p>
                          <p className="text-xl font-bold text-blue-600">{company.users_count || 0}</p>
                        </div>
                        {hasUsers && (
                          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                            {isExpanded ? (
                              <ChevronUp size={18} className="text-gray-600" />
                            ) : (
                              <ChevronDown size={18} className="text-gray-600" />
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Users List (Expanded) */}
                  {isExpanded && hasUsers && (
                    <div className="border-t border-gray-200 bg-gray-50 p-4">
                      <div className="space-y-2">
                        {company.users.map((user, idx) => (
                          <div
                            key={user.id || user._id || idx}
                            className="bg-white border border-gray-200 rounded-lg p-3 hover:border-blue-300 hover:shadow-sm transition-all"
                          >
                            <div className="flex items-start justify-between gap-3">
                              {/* User Info */}
                              <div className="flex items-start gap-3 flex-1 min-w-0">
                                {/* Avatar */}
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                                  {user.full_name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
                                </div>

                                {/* Details */}
                                <div className="flex-1 min-w-0">
                                  <h4 className="text-sm font-semibold text-gray-800 truncate">
                                    {user.full_name || 'No Name'}
                                  </h4>

                                  {/* 🔥 EMAIL - Prominently Highlighted */}
                                  <div className="flex items-center gap-2 mt-1.5">
                                    <Mail size={14} className="text-blue-600 flex-shrink-0" />
                                    <span className="text-base text-blue-700 font-semibold truncate">
                                      {user.email}
                                    </span>
                                  </div>

                                  {user.phone && (
                                    <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-500">
                                      <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                      </svg>
                                      <span>{user.phone}</span>
                                    </div>
                                  )}

                                  {user.department?.name && (
                                    <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-500">
                                      <Building2 size={12} className="flex-shrink-0" />
                                      <span>{user.department.name}</span>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* Role Badge */}
                              <div>
                                {user.role && ROLE_COLORS[user.role] ? (
                                  <div
                                    className="px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5"
                                    style={{
                                      backgroundColor: ROLE_COLORS[user.role].bg,
                                      color: ROLE_COLORS[user.role].text,
                                    }}
                                  >
                                    <Shield size={11} />
                                    {ROLE_COLORS[user.role].label}
                                  </div>
                                ) : (
                                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
                                    {user.role || 'User'}
                                  </span>
                                )}

                                {/* Active/Inactive status */}
                                <div className="mt-2 flex justify-end">
                                  {user.is_active !== false ? (
                                    <span className="inline-flex items-center gap-1 text-xs text-green-600">
                                      <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>
                                      Active
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                                      <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                                      Inactive
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Registered date */}
                            {user.created_at && (
                              <div className="mt-2 pt-2 border-t border-gray-100">
                                <p className="text-xs text-gray-400">
                                  Registered: {new Date(user.created_at).toLocaleDateString('en-IN', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                  })}
                                </p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* No Users Message */}
                  {isExpanded && !hasUsers && (
                    <div className="border-t border-gray-200 bg-gray-50 p-6 text-center">
                      <p className="text-sm text-gray-500">No users registered for this company yet</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default UsersRegistry
