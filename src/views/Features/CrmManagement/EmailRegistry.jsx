/* EmailRegistry.jsx — Email-centric view showing all registered emails across software */
import React, { useState, useEffect } from 'react'
import { Mail, Search, Loader2, Building2, Shield, Download, RefreshCw, Users as UsersIcon } from 'lucide-react'
import { Tag, Input, Select, Table, Button } from 'antd'
import toast from 'react-hot-toast'
import { getRequest } from '../../../Helpers'
import * as XLSX from 'xlsx'

const SOFTWARE_COLOR = { crm: 'blue', hr: 'green', school: 'orange' }
const SOFTWARE_LABEL = { crm: 'CRM', hr: 'HR', school: 'School' }

const ROLE_COLORS = {
  super_admin: { color: '#92400E', bg: '#FEF3C7', label: 'Super Admin' },
  admin: { color: '#1E40AF', bg: '#DBEAFE', label: 'Admin' },
  employee: { color: '#3730A3', bg: '#E0E7FF', label: 'Employee' },
}

const EmailRegistry = () => {
  const [allEmails, setAllEmails] = useState([])
  const [filteredEmails, setFilteredEmails] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [softwareFilter, setSoftwareFilter] = useState(null)
  const [roleFilter, setRoleFilter] = useState(null)
  const [statusFilter, setStatusFilter] = useState(null)
  const [companyFilter, setCompanyFilter] = useState(null)
  const [companiesList, setCompaniesList] = useState([])

  useEffect(() => {
    fetchAllEmails()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [searchTerm, softwareFilter, roleFilter, statusFilter, companyFilter, allEmails])

  const fetchAllEmails = async () => {
    setLoading(true)
    try {
      // Fetch all companies
      const companiesRes = await getRequest('platform/companies?isPagination=false')
      const companies = companiesRes?.data?.data?.list || companiesRes?.data?.data?.companies || companiesRes?.data?.data || []
      
      // Store companies list for filter dropdown
      setCompaniesList(companies.map(c => ({
        value: c._id || c.id,
        label: c.name,
        subdomain: c.subdomain,
      })))

      // Fetch users for each company and flatten the list
      const emailsList = []
      
      await Promise.all(
        companies.map(async (company) => {
          try {
            const usersRes = await getRequest(`platform/companies/${company._id || company.id}/users`)
            const users = usersRes?.data?.data?.users || usersRes?.data?.users || []
            
            users.forEach(user => {
              emailsList.push({
                email: user.email,
                full_name: user.full_name || 'N/A',
                role: user.role || 'employee',
                phone: user.phone,
                company_name: company.name,
                company_id: company._id || company.id,
                subdomain: company.subdomain,
                software: company.software || 'crm',
                is_active: user.is_active !== false,
                company_active: company.is_active !== false,
                created_at: user.created_at,
                department: user.department?.name,
              })
            })
          } catch (err) {
            console.error(`Failed to fetch users for ${company.name}:`, err)
          }
        })
      )

      // Sort by email
      emailsList.sort((a, b) => (a.email || '').localeCompare(b.email || ''))
      
      setAllEmails(emailsList)
      toast.success(`${emailsList.length} emails loaded`)
    } catch (err) {
      toast.error('Failed to load emails')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...allEmails]

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      filtered = filtered.filter(item =>
        item.email?.toLowerCase().includes(term) ||
        item.full_name?.toLowerCase().includes(term) ||
        item.company_name?.toLowerCase().includes(term) ||
        item.subdomain?.toLowerCase().includes(term)
      )
    }

    // Company filter
    if (companyFilter) {
      filtered = filtered.filter(item => item.company_id === companyFilter)
    }

    // Software filter
    if (softwareFilter) {
      filtered = filtered.filter(item => item.software === softwareFilter)
    }

    // Role filter
    if (roleFilter) {
      filtered = filtered.filter(item => item.role === roleFilter)
    }

    // Status filter
    if (statusFilter !== null) {
      filtered = filtered.filter(item => item.is_active === statusFilter)
    }

    setFilteredEmails(filtered)
  }

  const exportToExcel = () => {
    const exportData = filteredEmails.map((item, index) => ({
      'Sr.': index + 1,
      'Email': item.email,
      'User Name': item.full_name,
      'Role': ROLE_COLORS[item.role]?.label || item.role,
      'Phone': item.phone || 'N/A',
      'Company': item.company_name,
      'Subdomain': item.subdomain || 'N/A',
      'Software': SOFTWARE_LABEL[item.software] || item.software,
      'Status': item.is_active ? 'Active' : 'Inactive',
      'Company Status': item.company_active ? 'Active' : 'Inactive',
      'Department': item.department || 'N/A',
      'Registered': item.created_at ? new Date(item.created_at).toLocaleDateString('en-IN') : 'N/A',
    }))

    const worksheet = XLSX.utils.json_to_sheet(exportData)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Email Registry')
    
    // Auto-size columns
    const maxWidth = 50
    const colWidths = Object.keys(exportData[0] || {}).map(key => ({
      wch: Math.min(Math.max(key.length, ...exportData.map(row => String(row[key] || '').length)), maxWidth)
    }))
    worksheet['!cols'] = colWidths

    XLSX.writeFile(workbook, `Email_Registry_${new Date().toISOString().split('T')[0]}.xlsx`)
    toast.success('Excel file downloaded')
  }

  const columns = [
    {
      title: 'Sr.',
      key: 'sr',
      width: 60,
      align: 'center',
      fixed: 'left',
      render: (_, __, index) => index + 1,
    },
    {
      title: '📧 Email',
      dataIndex: 'email',
      key: 'email',
      width: 220,
      fixed: 'left',
      render: (email) => (
        <div className="flex items-center gap-2">
          <Mail size={14} className="text-blue-600 flex-shrink-0" />
          <span className="font-semibold text-blue-700 text-sm">{email}</span>
        </div>
      ),
    },
    {
      title: 'User Name',
      dataIndex: 'full_name',
      key: 'full_name',
      width: 180,
      render: (name) => <span className="font-medium text-gray-800">{name}</span>,
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      width: 130,
      align: 'center',
      render: (role) => {
        const roleInfo = ROLE_COLORS[role]
        if (roleInfo) {
          return (
            <span
              className="px-2.5 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1"
              style={{ backgroundColor: roleInfo.bg, color: roleInfo.color }}
            >
              <Shield size={11} />
              {roleInfo.label}
            </span>
          )
        }
        return <Tag>{role || 'User'}</Tag>
      },
    },
    {
      title: 'Phone',
      dataIndex: 'phone',
      key: 'phone',
      width: 130,
      render: (phone) => phone || <span className="text-gray-400">—</span>,
    },
    {
      title: 'Company',
      dataIndex: 'company_name',
      key: 'company_name',
      width: 180,
      render: (name, record) => (
        <div>
          <div className="flex items-center gap-2">
            <Building2 size={13} className="text-gray-500 flex-shrink-0" />
            <span className="font-medium text-gray-800 text-sm">{name}</span>
          </div>
          {record.subdomain && (
            <span className="text-xs text-gray-500 font-mono bg-gray-50 px-1.5 py-0.5 rounded mt-1 inline-block">
              {record.subdomain}
            </span>
          )}
        </div>
      ),
    },
    {
      title: 'Software',
      dataIndex: 'software',
      key: 'software',
      width: 100,
      align: 'center',
      render: (software) => (
        <Tag color={SOFTWARE_COLOR[software || 'crm']} className="text-xs">
          {SOFTWARE_LABEL[software || 'crm']}
        </Tag>
      ),
    },
    {
      title: 'User Status',
      dataIndex: 'is_active',
      key: 'is_active',
      width: 110,
      align: 'center',
      render: (isActive) =>
        isActive ? (
          <span className="inline-flex items-center gap-1 text-xs text-green-600 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>
            Active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-gray-400 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
            Inactive
          </span>
        ),
    },
    {
      title: 'Company Status',
      dataIndex: 'company_active',
      key: 'company_active',
      width: 130,
      align: 'center',
      render: (isActive) =>
        isActive ? (
          <span className="inline-flex items-center gap-1 text-xs text-green-600 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>
            Active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-red-500 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
            Inactive
          </span>
        ),
    },
    {
      title: 'Department',
      dataIndex: 'department',
      key: 'department',
      width: 140,
      render: (dept) => dept || <span className="text-gray-400">—</span>,
    },
    {
      title: 'Registered',
      dataIndex: 'created_at',
      key: 'created_at',
      width: 110,
      align: 'center',
      render: (date) =>
        date ? (
          <span className="text-xs text-gray-600">
            {new Date(date).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        ) : (
          <span className="text-gray-400">—</span>
        ),
    },
  ]

  const totalEmails = filteredEmails.length
  const totalActive = filteredEmails.filter(e => e.is_active).length
  const totalInactive = filteredEmails.filter(e => !e.is_active).length
  const totalAdmins = filteredEmails.filter(e => e.role === 'admin' || e.role === 'super_admin').length
  const totalEmployees = filteredEmails.filter(e => e.role === 'employee').length

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#12ACA2] to-[#0B857D] flex items-center justify-center shadow-md">
                <Mail size={24} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Email Registry</h1>
                <p className="text-sm text-gray-500">All registered emails across all software</p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                icon={<Download size={16} />}
                onClick={exportToExcel}
                disabled={filteredEmails.length === 0}
                className="flex items-center gap-2"
              >
                Export Excel
              </Button>
              <Button
                type="primary"
                icon={<RefreshCw size={16} className={loading ? 'animate-spin' : ''} />}
                onClick={fetchAllEmails}
                loading={loading}
                className="flex items-center gap-2"
              >
                Refresh
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 mt-4">
            <div className="bg-gradient-to-br from-teal-50 to-teal-100 rounded-lg p-3 border border-teal-200">
              <p className="text-xs text-teal-700 font-medium mb-1">Total Emails</p>
              <p className="text-2xl font-bold text-teal-800">{totalEmails}</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-3 border border-green-200">
              <p className="text-xs text-green-700 font-medium mb-1">Active Users</p>
              <p className="text-2xl font-bold text-green-800">{totalActive}</p>
            </div>
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg p-3 border border-slate-200">
              <p className="text-xs text-slate-600 font-medium mb-1">Inactive Users</p>
              <p className="text-2xl font-bold text-slate-700">{totalInactive}</p>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-3 border border-blue-200">
              <p className="text-xs text-blue-700 font-medium mb-1">Admins</p>
              <p className="text-2xl font-bold text-blue-800">{totalAdmins}</p>
            </div>
            <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 rounded-lg p-3 border border-cyan-200">
              <p className="text-xs text-cyan-700 font-medium mb-1">Employees</p>
              <p className="text-2xl font-bold text-cyan-800">{totalEmployees}</p>
            </div>
          </div>

          {/* Company Filter Indicator */}
          {companyFilter && (
            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 size={16} className="text-blue-600" />
                <span className="text-sm text-blue-700 font-medium">
                  Showing results for: <strong>{companiesList.find(c => c.value === companyFilter)?.label}</strong>
                </span>
              </div>
              <button
                onClick={() => setCompanyFilter(null)}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Clear Filter
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="px-6 py-4 bg-white border-b border-gray-200">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            placeholder="Search email, name, company, subdomain..."
            prefix={<Search size={16} className="text-gray-400" />}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            allowClear
            className="max-w-md"
          />

          <Select
            placeholder="Select Company"
            value={companyFilter}
            onChange={setCompanyFilter}
            allowClear
            showSearch
            filterOption={(input, option) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
            style={{ width: 220 }}
            options={companiesList}
          />

          <Select
            placeholder="Software Type"
            value={softwareFilter}
            onChange={setSoftwareFilter}
            allowClear
            style={{ width: 150 }}
            options={[
              { value: 'crm', label: '📱 CRM' },
              { value: 'hr', label: '👥 HR' },
              { value: 'school', label: '🎓 School' },
            ]}
          />

          <Select
            placeholder="Role"
            value={roleFilter}
            onChange={setRoleFilter}
            allowClear
            style={{ width: 150 }}
            options={[
              { value: 'super_admin', label: 'Super Admin' },
              { value: 'admin', label: 'Admin' },
              { value: 'employee', label: 'Employee' },
            ]}
          />

          <Select
            placeholder="User Status"
            value={statusFilter}
            onChange={setStatusFilter}
            allowClear
            style={{ width: 130 }}
            options={[
              { value: true, label: 'Active' },
              { value: false, label: 'Inactive' },
            ]}
          />

          {(searchTerm || companyFilter || softwareFilter || roleFilter || statusFilter !== null) && (
            <Button
              onClick={() => {
                setSearchTerm('')
                setCompanyFilter(null)
                setSoftwareFilter(null)
                setRoleFilter(null)
                setStatusFilter(null)
              }}
              type="text"
              danger
            >
              Clear All Filters
            </Button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="px-6 py-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <Table
            columns={columns}
            dataSource={filteredEmails}
            loading={loading}
            rowKey={(record, index) => `${record.email}-${record.company_id}-${index}`}
            pagination={{
              pageSize: 50,
              showSizeChanger: true,
              showTotal: (total) => `Total ${total} emails`,
              pageSizeOptions: ['20', '50', '100', '200'],
            }}
            scroll={{ x: 1600, y: 'calc(100vh - 400px)' }}
            size="small"
            bordered
            locale={{
              emptyText: (
                <div className="py-12">
                  <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                    <Mail size={32} className="text-gray-400" />
                  </div>
                  <p className="text-gray-600 font-medium">No emails found</p>
                  <p className="text-gray-400 text-sm mt-1">Try adjusting your filters</p>
                </div>
              ),
            }}
          />
        </div>
      </div>
    </div>
  )
}

export default EmailRegistry
