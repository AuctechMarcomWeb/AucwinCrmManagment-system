/* CrmListing.jsx — based on cloudxmultitenentAdmin SchoolListing.jsx
   Changes: School → CRM Company, API: schools → platform/companies */
import React, { useState, useEffect } from 'react'
import { Building2, Plus, Eye, Edit, Trash2, LogIn, CreditCard } from 'lucide-react'
import { Tag, Switch, Tooltip } from 'antd'
import toast from 'react-hot-toast'
import { deleteRequest, getRequest, patchRequest, postRequest } from '../../../Helpers'
import CrmFilters from './CrmFilters'
import CrmRegisterModal from './CrmRegisterModal'
import QuickLoginModal from './QuickLoginModal'
import SubscriptionModal from './subscriptionAddModal'
import UsersListModal from './UsersListModal'
import DeleteModal from '../../../components/DeleteModal/DeleteModal'
import AppTable, { Td } from '../../../components/AppTable'
import { useNavigate } from 'react-router-dom'

const SOFTWARE_COLOR = { crm: 'blue', hr: 'green', school: 'orange' }
const SOFTWARE_LABEL = { crm: 'CRM', hr: 'HR', school: 'School' }

/* CRM app URL — dev: 5173, prod: set VITE_CRM_APP_URL in .env */
const CRM_APP_URL = (import.meta.env.VITE_CRM_APP_URL || 'http://localhost:5173').replace(/\/$/, '')

const CrmListing = () => {
  const navigate = useNavigate()

  const [data, setData]       = useState([])
  const [loading, setLoading] = useState(false)
  const [page, setPage]       = useState(1)
  const [limit, setLimit]     = useState(10)
  const [total, setTotal]     = useState(0)

  const [appliedFilters, setAppliedFilters] = useState({ search: '', isActive: null, software: null })
  const [isModalOpen, setIsModalOpen]       = useState(false)
  const [selectedItem, setSelectedItem]     = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteLoading, setDeleteLoading]   = useState(false)
  const [quickLoginId, setQuickLoginId]           = useState(null)
  const [quickLoginCompany, setQuickLoginCompany] = useState(null)
  const [subCompany, setSubCompany]               = useState(null)  // subscription modal
  const [usersModalCompany, setUsersModalCompany] = useState(null)  // users list modal

  /* ── Fetch ── */
  const fetchCompanies = () => {
    setLoading(true)
    const params = { page, limit, isPagination: true }
    if (appliedFilters.search)            params.search   = appliedFilters.search
    if (appliedFilters.isActive !== null) params.isActive = appliedFilters.isActive
    if (appliedFilters.software)          params.software = appliedFilters.software

    getRequest(`platform/companies?${new URLSearchParams(params).toString()}`)
      .then((res) => {
        const payload = res?.data?.data
        const list    = Array.isArray(payload) ? payload : (payload?.list || payload?.companies || [])
        setData(list)
        setTotal(payload?.total || payload?.pagination?.totalRows || list.length || 0)
      })
      .catch(() => toast.error('Failed to load companies'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchCompanies() }, [appliedFilters, page, limit])

  /* ── Delete ── */
  const confirmDelete = async () => {
    if (!selectedItem) return
    setDeleteLoading(true)
    try {
      await deleteRequest(`platform/companies/${selectedItem._id || selectedItem.id}`)
      toast.success('Company deleted')
      setShowDeleteModal(false)
      setSelectedItem(null)
      fetchCompanies()
    } catch {
      toast.error('Delete failed')
    } finally {
      setDeleteLoading(false)
    }
  }

  /* ── Status toggle ── */
  const handleStatusChange = async (checked, record) => {
    try {
      const response = await patchRequest({ url: `platform/companies/toggle-status/${record._id || record.id}` })
      toast.success(response?.data?.message || 'Status updated successfully')
      fetchCompanies()
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update status')
    }
  }

  /* ── Direct Login ── */
  const openQuickLogin = (e, row) => {
    e.stopPropagation()
    setQuickLoginCompany(row)
  }

  /* ── Columns ── */
  const COLUMNS = [
    { key: 'sr',         label: 'Sr.',        align: 'center', width: 60,  sticky: 'left'  },
    { key: 'company',    label: 'Company',    align: 'left',   width: 230 },
    { key: 'subdomain',  label: 'Subdomain',  align: 'center', width: 190 },
    { key: 'software',   label: 'Software',   align: 'center', width: 120 },
    { key: 'users',      label: 'Registered Users', align: 'center', width: 150 },
    { key: 'status',     label: 'Status',     align: 'center', width: 120 },
    { key: 'registered', label: 'Registered', align: 'center', width: 130 },
    { key: 'actions',    label: 'Actions',    align: 'center', width: 230, sticky: 'right' },
  ]

  return (
    <div className="min-h-screen">

      {/* ── Header ── */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 mb-4 flex justify-between items-center flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
            <Building2 size={20} className="text-[#e24028]" />
            CRM Management
          </h1>
          <p className="text-sm text-gray-500">Manage all registered CRM companies</p>
        </div>
        <button
          onClick={() => { setSelectedItem(null); setIsModalOpen(true) }}
          className="bg-[#0c3b73] hover:bg-[#0a2f5c] text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition"
        >
          <Plus size={16} /> Register Company
        </button>
      </div>

      {/* ── Filters ── */}
      <CrmFilters
        appliedFilters={appliedFilters}
        onApply={(f) => { setAppliedFilters(f); setPage(1) }}
        onClear={() => { setAppliedFilters({ search: '', isActive: null, software: null }); setPage(1) }}
      />

      {/* ── Table ── */}
      <AppTable
        columns={COLUMNS}
        data={data}
        loading={loading}
        emptyText="No companies found"
        page={page}
        limit={limit}
        total={total}
        onPageChange={(p) => setPage(p)}
        onPageSizeChange={(size) => { setLimit(size); setPage(1) }}
        rowKey={(row) => row._id || row.id}
        onRowClick={(row) => navigate(`/app-management/details/${row._id || row.id}`)}
      >
        {(row, index) => (
          <>
            {/* Sr */}
            <Td align="center" sticky="left">{(page - 1) * limit + index + 1}</Td>

            {/* Company */}
            <Td>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-200 flex-shrink-0">
                  {row.logo
                    ? <img src={row.logo} alt="" className="w-full h-full object-contain p-0.5" />
                    : <Building2 size={16} className="text-gray-400" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800 leading-tight">{row.name}</p>
                  {row.email && <p className="text-xs text-gray-400 truncate max-w-[180px]">{row.email}</p>}
                </div>
              </div>
            </Td>

            {/* Subdomain */}
            <Td align="center">
              {row.subdomain
                ? <span className="font-mono text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded border border-gray-200">{row.subdomain}</span>
                : <span className="text-gray-400 text-xs">—</span>}
            </Td>

            {/* Software */}
            <Td align="center">
              <Tag color={SOFTWARE_COLOR[row.software || 'crm'] || 'default'} className="text-xs capitalize">
                {SOFTWARE_LABEL[row.software || 'crm'] || row.software || '—'}
              </Tag>
            </Td>

            {/* Registered Users */}
            <Td align="center">
              <Tooltip title="Click to view users">
                <button
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 text-xs font-medium transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    setUsersModalCompany(row);
                  }}
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  <span>{row.users_count || row.usersCount || 0}</span>
                </button>
              </Tooltip>
            </Td>

            {/* Status */}
            <Td align="center" onClick={(e) => e.stopPropagation()}>
              <Switch
                checked={row.is_active !== false && row.isActive !== false}
                checkedChildren="Active"
                unCheckedChildren="Inactive"
                onChange={(checked) => handleStatusChange(checked, row)}
              />
            </Td>

            {/* Registered */}
            <Td align="center">
              {(row.created_at || row.createdAt)
                ? <span className="text-xs text-gray-500">
                    {new Date(row.created_at || row.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                : <span className="text-gray-400 text-xs">—</span>}
            </Td>

            {/* Actions */}
            <Td align="center" sticky="right" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-center gap-1.5">
                <Tooltip title="View Details">
                  <button
                    className="w-8 h-8 flex items-center justify-center rounded-full text-green-600 hover:text-white hover:bg-green-600 transition-all"
                    onClick={() => navigate(`/app-management/details/${row._id || row.id}`)}
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </Tooltip>
                <Tooltip title="Assign Subscription">
                  <button
                    className="w-8 h-8 flex items-center justify-center rounded-full text-amber-600 hover:text-white hover:bg-amber-600 transition-all"
                    onClick={(e) => { e.stopPropagation(); setSubCompany(row) }}
                  >
                    <CreditCard className="w-4 h-4" />
                  </button>
                </Tooltip>
                <Tooltip title="Direct Login to CRM">
                  <button
                    className="w-8 h-8 flex items-center justify-center rounded-full text-indigo-600 hover:text-white hover:bg-indigo-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    onClick={(e) => openQuickLogin(e, row)}
                    disabled={row.is_active === false}
                  >
                    <LogIn className="w-4 h-4" />
                  </button>
                </Tooltip>
                <Tooltip title="Edit">
                  <button
                    className="w-8 h-8 flex items-center justify-center rounded-full text-blue-600 hover:text-white hover:bg-blue-600 transition-all"
                    onClick={() => { setSelectedItem(row); setIsModalOpen(true) }}
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                </Tooltip>
                <Tooltip title="Delete">
                  <button
                    className="w-8 h-8 flex items-center justify-center rounded-full text-red-600 hover:text-white hover:bg-red-600 transition-all"
                    onClick={() => { setSelectedItem(row); setShowDeleteModal(true) }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </Tooltip>
              </div>
            </Td>
          </>
        )}
      </AppTable>

      {/* ── Modals ── */}
      <DeleteModal
        open={showDeleteModal}
        itemName={selectedItem?.name}
        loading={deleteLoading}
        onConfirm={confirmDelete}
        onCancel={() => { setShowDeleteModal(false); setSelectedItem(null) }}
      />

      {isModalOpen && (
        <CrmRegisterModal
          key={selectedItem?._id || selectedItem?.id || 'new'}
          open={isModalOpen}
          editData={selectedItem}
          onClose={() => setIsModalOpen(false)}
          refresh={() => { setPage(1); fetchCompanies() }}
        />
      )}

      <QuickLoginModal
        open={!!quickLoginCompany}
        company={quickLoginCompany}
        onClose={() => setQuickLoginCompany(null)}
      />

      {subCompany && (
        <SubscriptionModal
          open={!!subCompany}
          onClose={() => setSubCompany(null)}
          refresh={fetchCompanies}
          preSelectedSchoolId={subCompany._id || subCompany.id}
          preSelectedCompany={subCompany}
        />
      )}

      {usersModalCompany && (
        <UsersListModal
          open={!!usersModalCompany}
          onClose={() => setUsersModalCompany(null)}
          companyId={usersModalCompany._id || usersModalCompany.id}
          companyName={usersModalCompany.name}
        />
      )}
    </div>
  )
}

export default CrmListing
