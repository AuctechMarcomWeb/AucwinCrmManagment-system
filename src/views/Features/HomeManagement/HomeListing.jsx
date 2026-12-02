import React, { useState, useEffect } from 'react'
import { Building2, Plus, Eye, Edit, Trash2, Clock } from 'lucide-react'
import { Tag, Switch, Tooltip } from 'antd'
import toast from 'react-hot-toast'
import { deleteRequest, getRequest, patchRequest } from '../../../Helpers'
import HomeFilters from './HomeFilters'
import HomeCreateModal from './HomeCreateModal'
import DeleteModal from '../../../components/DeleteModal/DeleteModal'
import AppTable, { Td } from '../../../components/AppTable'

const HomeListing = () => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [total, setTotal] = useState(0)

  const [appliedFilters, setAppliedFilters] = useState({ search: '', isActive: null })
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  /* ── Fetch schools ── */
  const fetchSchools = () => {
    setLoading(true)
    const params = { page, limit, isPagination: true }
    if (appliedFilters.search) params.search = appliedFilters.search
    if (appliedFilters.isActive !== null) params.isActive = appliedFilters.isActive

    getRequest(`platform/companies?${new URLSearchParams(params).toString()}`)
      .then((res) => {
        setData(res?.data?.data?.tenants || res?.data?.data?.list || [])
        setTotal(res?.data?.data?.total || res?.data?.data?.pagination?.totalRows || 0)
      })
      .catch(() => toast.error('Failed to load schools'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchSchools() }, [appliedFilters, page, limit])

  /* ── Delete ── */
  const confirmDelete = async () => {
    if (!selectedItem) return
    setDeleteLoading(true)
    try {
      await deleteRequest(`platform/companies/${selectedItem._id}`)
      toast.success('Company deleted successfully')
      setShowDeleteModal(false)
      setSelectedItem(null)
      fetchSchools()
    } catch {
      toast.error('Delete failed')
    } finally {
      setDeleteLoading(false)
    }
  }

  /* ── Status toggle ── */
  const handleStatusChange = async (checked, record) => {
    try {
      const response = await patchRequest({ url: `platform/companies/toggle-status/${record._id}` })
      toast.success(response?.data?.message || 'Status updated successfully')
      fetchSchools()
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to update status')
    }
  }

  /* ── Plan cell ── */
  const PlanCell = ({ row }) => {
    if (!row.planName) return <span className="text-gray-400 text-xs">No Plan</span>
    const statusColorMap = { ACTIVE: 'green', TRIAL: 'blue', EXPIRED: 'red', CANCELLED: 'volcano', PENDING: 'orange' }
    const isExpired = row.planEndDate && new Date(row.planEndDate) < new Date()
    const daysLeft = row.planEndDate
      ? Math.ceil((new Date(row.planEndDate) - new Date()) / (1000 * 60 * 60 * 24))
      : null
    return (
      <Tooltip title={row.planEndDate ? `Expires: ${new Date(row.planEndDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}` : ''}>
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs font-medium text-gray-700">{row.planName}</span>
          <div className="flex items-center gap-1">
            <Tag
              color={isExpired ? 'red' : statusColorMap[row.planStatus] || 'default'}
              className="text-[10px] px-1.5 py-0 leading-tight m-0"
            >
              {isExpired ? 'EXPIRED' : (row.planStatus || '—')}
            </Tag>
            {daysLeft !== null && !isExpired && daysLeft <= 30 && (
              <span className="text-[10px] text-orange-500 flex items-center gap-0.5">
                <Clock size={10} /> {daysLeft}d left
              </span>
            )}
          </div>
        </div>
      </Tooltip>
    )
  }

  /* ── Column definitions ── */
  const COLUMNS = [
    { key: 'sr',         label: 'Sr.',        align: 'center', width: 60,  sticky: 'left' },
    { key: 'school',     label: 'School',     align: 'left',   width: 230 },
    { key: 'subdomain',  label: 'Subdomain',  align: 'center', width: 190 },
    { key: 'contact',    label: 'Contact',    align: 'center', width: 160 },
    { key: 'db',         label: 'Database',   align: 'center', width: 110 },
    { key: 'plan',       label: 'Plan',       align: 'center', width: 160 },
    { key: 'status',     label: 'Status',     align: 'center', width: 120 },
    { key: 'registered', label: 'Registered', align: 'center', width: 130 },
    { key: 'actions',    label: 'Actions',    align: 'center', width: 140, sticky: 'right' },
  ]

  return (
    <div className="min-h-screen">
      {/* ── Header ── */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 mb-4 flex justify-between items-center flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
            <Building2 size={20} className="text-[#e24028]" />
            Home Management
          </h1>
          <p className="text-sm text-gray-500">Create and manage all registered schools / homes</p>
        </div>
        <button
          onClick={() => { setSelectedItem(null); setIsModalOpen(true) }}
          className="bg-[#0c3b73] hover:bg-[#0a2f5c] text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition"
        >
          <Plus size={16} /> Register School
        </button>
      </div>

      {/* ── Filters ── */}
      <HomeFilters
        appliedFilters={appliedFilters}
        onApply={(f) => { setAppliedFilters(f); setPage(1) }}
        onClear={() => { setAppliedFilters({ search: '', isActive: null }); setPage(1) }}
      />

      {/* ── Table ── */}
      <AppTable
        columns={COLUMNS}
        data={data}
        loading={loading}
        emptyText="No schools found"
        page={page}
        limit={limit}
        total={total}
        onPageChange={(p) => setPage(p)}
        onPageSizeChange={(size) => { setLimit(size); setPage(1) }}
        rowKey={(row) => row._id}
      >
        {(row, index) => (
          <>
            {/* Sr */}
            <Td align="center" sticky="left">{(page - 1) * limit + index + 1}</Td>

            {/* School */}
            <Td>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-200 flex-shrink-0">
                  {row.logo
                    ? <img src={row.logo} alt="" className="w-full h-full object-contain p-0.5" />
                    : <Building2 size={16} className="text-gray-400" />}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-800 leading-tight">
                    {row.schoolName || row.name}
                  </p>
                  {row.schoolEmail && (
                    <p className="text-xs text-gray-400 truncate max-w-[180px]">{row.schoolEmail}</p>
                  )}
                </div>
              </div>
            </Td>

            {/* Subdomain */}
            <Td align="center">
              {row.subdomain
                ? (
                  <span className="font-mono text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded border border-gray-200">
                    {row.subdomain}
                  </span>
                )
                : <span className="text-gray-400 text-xs">—</span>}
            </Td>

            {/* Contact */}
            <Td align="center">
              <div className="text-xs text-gray-600 space-y-0.5">
                {row.schoolContact && <div>{row.schoolContact}</div>}
                {row.schoolCode && (
                  <div className="text-gray-400">Code: {row.schoolCode}</div>
                )}
              </div>
            </Td>

            {/* Database */}
            <Td align="center">
              {row.dbUri
                ? <Tag color="purple" className="text-xs">Custom DB</Tag>
                : <Tag color="default" className="text-xs">Shared DB</Tag>}
            </Td>

            {/* Plan */}
            <Td align="center"><PlanCell row={row} /></Td>

            {/* Status */}
            <Td align="center" onClick={(e) => e.stopPropagation()}>
              <Switch
                checked={row.isActive}
                checkedChildren="Active"
                unCheckedChildren="Inactive"
                onChange={(checked) => handleStatusChange(checked, row)}
              />
            </Td>

            {/* Registered */}
            <Td align="center">
              {row.createdAt
                ? (
                  <span className="text-xs text-gray-500">
                    {new Date(row.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit', month: 'short', year: 'numeric',
                    })}
                  </span>
                )
                : <span className="text-gray-400 text-xs">—</span>}
            </Td>

            {/* Actions */}
            <Td align="center" sticky="right" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-center gap-1.5">
                <Tooltip title="Edit School">
                  <button
                    className="w-8 h-8 flex items-center justify-center rounded-full text-blue-600 hover:text-white hover:bg-blue-600 transition-all"
                    onClick={() => { setSelectedItem(row); setIsModalOpen(true) }}
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                </Tooltip>
                <Tooltip title="Delete School">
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
        itemName={selectedItem?.schoolName || selectedItem?.name}
        loading={deleteLoading}
        onConfirm={confirmDelete}
        onCancel={() => { setShowDeleteModal(false); setSelectedItem(null) }}
      />

      {isModalOpen && (
        <HomeCreateModal
          key={selectedItem?._id || 'new'}
          open={isModalOpen}
          editData={selectedItem}
          onClose={() => { setIsModalOpen(false); setSelectedItem(null) }}
          refresh={() => { setPage(1); fetchSchools() }}
        />
      )}
    </div>
  )
}

export default HomeListing
