import React, { useState, useEffect } from 'react'
import {
  Users, Eye, Trash2, CheckCircle2, RefreshCw,
  TrendingUp, Phone, Mail, Building2, Star,
} from 'lucide-react'
import { Tag, Switch, Tooltip, Select } from 'antd'
import toast from 'react-hot-toast'
import { deleteRequest, getRequest, patchRequest } from '../../../Helpers'
import DeleteModal from '../../../components/DeleteModal/DeleteModal'
import AppTable, { Td } from '../../../components/AppTable'
import { useNavigate } from 'react-router-dom'
import LeadUpdateModal from './LeadUpdateModal'

const { Option } = Select

/* ── Status config ─────────────────────────────────── */
const STATUS_CFG = {
  new:            { color: 'blue',    label: 'New'            },
  contacted:      { color: 'orange',  label: 'Contacted'      },
  demo_scheduled: { color: 'purple',  label: 'Demo Scheduled' },
  demo_done:      { color: 'cyan',    label: 'Demo Done'      },
  converted:      { color: 'green',   label: 'Converted'      },
  lost:           { color: 'red',     label: 'Lost'           },
  junk:           { color: 'default', label: 'Junk'           },
}
const PRIORITY_CFG = {
  high:   { color: 'red',    label: 'High'   },
  medium: { color: 'orange', label: 'Medium' },
  low:    { color: 'default', label: 'Low'   },
}
const SOURCE_LABEL = {
  website: 'Website', referral: 'Referral', social_media: 'Social Media',
  facebook: 'Facebook', phone: 'Phone', walk_in: 'Walk-In',
  advertisement: 'Advertisement', other: 'Other',
}

/* ── Stat Card ──────────────────────────────────────── */
function MiniStat({ label, value, color }) {
  const cls = {
    blue:   'bg-blue-50 text-blue-700 border-blue-100',
    green:  'bg-emerald-50 text-emerald-700 border-emerald-100',
    orange: 'bg-orange-50 text-orange-700 border-orange-100',
    purple: 'bg-purple-50 text-purple-700 border-purple-100',
    red:    'bg-rose-50 text-rose-700 border-rose-100',
  }[color] || 'bg-slate-50 text-slate-700 border-slate-100'
  return (
    <div className={`rounded-xl border px-4 py-3 ${cls}`}>
      <p className="text-xs font-medium opacity-70">{label}</p>
      <p className="text-2xl font-bold leading-tight mt-0.5">{value ?? 0}</p>
    </div>
  )
}

/* ── Main ───────────────────────────────────────────── */
const LeadsListing = () => {
  const navigate = useNavigate()

  const [data,    setData]    = useState([])
  const [stats,   setStats]   = useState({})
  const [loading, setLoading] = useState(false)
  const [page,    setPage]    = useState(1)
  const [limit,   setLimit]   = useState(15)
  const [total,   setTotal]   = useState(0)

  const [filters, setFilters] = useState({ search: '', status: '', priority: '', source: '' })
  const [selectedItem,    setSelectedItem]    = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteLoading,   setDeleteLoading]   = useState(false)
  const [updateModal,     setUpdateModal]     = useState(false)

  /* ── Fetch leads ── */
  const fetchLeads = () => {
    setLoading(true)
    const p = { page, limit, isPagination: true }
    if (filters.search)   p.search   = filters.search
    if (filters.status)   p.status   = filters.status
    if (filters.priority) p.priority = filters.priority
    if (filters.source)   p.source   = filters.source
    getRequest(`crm-leads?${new URLSearchParams(p)}`)
      .then((res) => {
        const payload = res?.data?.data
        const list    = Array.isArray(payload) ? payload : (payload?.list || [])
        setData(list)
        setTotal(payload?.total || list.length || 0)
      })
      .catch(() => toast.error('Failed to load leads'))
      .finally(() => setLoading(false))
  }

  /* ── Fetch stats ── */
  const fetchStats = () => {
    getRequest('crm-leads/stats')
      .then((res) => setStats(res?.data?.data || {}))
      .catch(() => {})
  }

  useEffect(() => { fetchLeads() }, [filters, page, limit])
  useEffect(() => { fetchStats() }, [])

  /* ── Delete ── */
  const confirmDelete = async () => {
    if (!selectedItem) return
    setDeleteLoading(true)
    try {
      await deleteRequest(`crm-leads/${selectedItem._id}`)
      toast.success('Lead deleted')
      setShowDeleteModal(false)
      setSelectedItem(null)
      fetchLeads(); fetchStats()
    } catch { toast.error('Delete failed') }
    finally  { setDeleteLoading(false) }
  }

  /* ── Columns ── */
  const COLUMNS = [
    { key: 'sr',       label: 'Sr.',      align: 'center', width: 55,  sticky: 'left'  },
    { key: 'contact',  label: 'Contact',  align: 'left',   width: 230 },
    { key: 'company',  label: 'Company',  align: 'left',   width: 180 },
    { key: 'source',   label: 'Source',   align: 'center', width: 130 },
    { key: 'status',   label: 'Status',   align: 'center', width: 140 },
    { key: 'priority', label: 'Priority', align: 'center', width: 110 },
    { key: 'trial',    label: 'Trial',    align: 'center', width: 90  },
    { key: 'date',     label: 'Date',     align: 'center', width: 120 },
    { key: 'actions',  label: 'Actions',  align: 'center', width: 130, sticky: 'right' },
  ]

  const f = (k, v) => { setFilters(p => ({ ...p, [k]: v })); setPage(1) }

  return (
    <div className="min-h-screen space-y-4">

      {/* ── Header ── */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 flex justify-between items-center flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
            <Users size={20} className="text-[#e24028]" />
            Leads &amp; Registrations
          </h1>
          <p className="text-sm text-gray-500">Businesses interested in using the CRM</p>
        </div>
        <button
          onClick={() => { fetchLeads(); fetchStats() }}
          className="border border-gray-200 hover:bg-gray-50 text-gray-600 px-3 py-2 rounded-lg flex items-center gap-2 text-sm transition"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <MiniStat label="Total Leads"    value={stats.total}          color="blue"   />
        <MiniStat label="New"            value={stats.new}            color="blue"   />
        <MiniStat label="Demo Scheduled" value={stats.demo_scheduled} color="purple" />
        <MiniStat label="Converted"      value={stats.converted}      color="green"  />
        <MiniStat label="Trial Requests" value={stats.trial_requested} color="orange" />
        <MiniStat label="This Month"     value={stats.this_month}     color="blue"   />
      </div>

      {/* ── Conversion Rate ── */}
      {stats.total > 0 && (
        <div className="bg-white rounded-xl border border-emerald-100 px-4 py-3 flex items-center gap-3">
          <TrendingUp size={18} className="text-emerald-600" />
          <span className="text-sm font-medium text-slate-700">
            Conversion Rate: <span className="text-emerald-700 font-bold">{stats.conversion_rate}%</span>
          </span>
          <span className="text-xs text-slate-400">({stats.converted} converted out of {stats.total} total leads)</span>
        </div>
      )}

      {/* ── Filters ── */}
      <div className="bg-white p-3 rounded-xl border border-gray-200 flex flex-wrap gap-3 items-center">
        <input
          value={filters.search}
          onChange={(e) => f('search', e.target.value)}
          placeholder="Search name, email, company..."
          className="h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73] w-56"
        />
        <Select
          value={filters.status || undefined}
          onChange={(v) => f('status', v || '')}
          allowClear
          placeholder="Status"
          size="middle"
          style={{ width: 150 }}
        >
          {Object.entries(STATUS_CFG).map(([v, c]) => (
            <Option key={v} value={v}>{c.label}</Option>
          ))}
        </Select>
        <Select
          value={filters.priority || undefined}
          onChange={(v) => f('priority', v || '')}
          allowClear
          placeholder="Priority"
          size="middle"
          style={{ width: 120 }}
        >
          {Object.entries(PRIORITY_CFG).map(([v, c]) => (
            <Option key={v} value={v}>{c.label}</Option>
          ))}
        </Select>
        <Select
          value={filters.source || undefined}
          onChange={(v) => f('source', v || '')}
          allowClear
          placeholder="Source"
          size="middle"
          style={{ width: 150 }}
        >
          {Object.entries(SOURCE_LABEL).map(([v, l]) => (
            <Option key={v} value={v}>{l}</Option>
          ))}
        </Select>
        {(filters.search || filters.status || filters.priority || filters.source) && (
          <button
            onClick={() => { setFilters({ search: '', status: '', priority: '', source: '' }); setPage(1) }}
            className="text-xs text-red-500 hover:text-red-700 underline"
          >
            Clear
          </button>
        )}
      </div>

      {/* ── Table ── */}
      <AppTable
        columns={COLUMNS}
        data={data}
        loading={loading}
        emptyText="No leads found"
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
        onPageSizeChange={(s) => { setLimit(s); setPage(1) }}
        rowKey={(r) => r._id}
        onRowClick={(r) => navigate(`/leads-registrations/details/${r._id}`)}
      >
        {(row, index) => (
          <>
            <Td align="center" sticky="left">{(page - 1) * limit + index + 1}</Td>

            {/* Contact */}
            <Td>
              <div>
                <p className="text-sm font-medium text-gray-800 leading-tight">{row.full_name}</p>
                <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                  <Mail size={10} /> {row.email}
                </p>
                {row.phone && (
                  <p className="text-xs text-gray-400 flex items-center gap-1">
                    <Phone size={10} /> {row.phone}
                  </p>
                )}
              </div>
            </Td>

            {/* Company */}
            <Td>
              {row.company_name
                ? <div className="flex items-center gap-2">
                    <Building2 size={13} className="text-gray-400 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-gray-700 leading-tight">{row.company_name}</p>
                      {row.designation && <p className="text-xs text-gray-400">{row.designation}</p>}
                    </div>
                  </div>
                : <span className="text-gray-400 text-xs">—</span>}
            </Td>

            {/* Source */}
            <Td align="center">
              <span className="text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">
                {SOURCE_LABEL[row.source] || row.source || '—'}
              </span>
            </Td>

            {/* Status */}
            <Td align="center">
              <Tag color={STATUS_CFG[row.status]?.color || 'default'} className="text-xs">
                {STATUS_CFG[row.status]?.label || row.status}
              </Tag>
            </Td>

            {/* Priority */}
            <Td align="center">
              <Tag color={PRIORITY_CFG[row.priority]?.color || 'default'} className="text-xs capitalize">
                {row.priority || '—'}
              </Tag>
            </Td>

            {/* Trial */}
            <Td align="center">
              {row.trial_requested
                ? <span className="text-xs bg-orange-50 text-orange-600 border border-orange-200 px-2 py-0.5 rounded-full font-medium">Yes</span>
                : <span className="text-xs text-gray-400">No</span>}
            </Td>

            {/* Date */}
            <Td align="center">
              <span className="text-xs text-gray-500">
                {row.created_at
                  ? new Date(row.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                  : '—'}
              </span>
            </Td>

            {/* Actions */}
            <Td align="center" sticky="right" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-center gap-1.5">
                <Tooltip title="View">
                  <button
                    className="w-8 h-8 flex items-center justify-center rounded-full text-green-600 hover:bg-green-600 hover:text-white transition"
                    onClick={() => navigate(`/leads-registrations/details/${row._id}`)}
                  >
                    <Eye size={14} />
                  </button>
                </Tooltip>
                <Tooltip title="Edit">
                  <button
                    className="w-8 h-8 flex items-center justify-center rounded-full text-blue-600 hover:bg-blue-600 hover:text-white transition"
                    onClick={() => { setSelectedItem(row); setUpdateModal(true) }}
                  >
                    <Star size={14} />
                  </button>
                </Tooltip>
                <Tooltip title="Delete">
                  <button
                    className="w-8 h-8 flex items-center justify-center rounded-full text-red-600 hover:bg-red-600 hover:text-white transition"
                    onClick={() => { setSelectedItem(row); setShowDeleteModal(true) }}
                  >
                    <Trash2 size={14} />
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
        itemName={selectedItem?.full_name}
        loading={deleteLoading}
        onConfirm={confirmDelete}
        onCancel={() => { setShowDeleteModal(false); setSelectedItem(null) }}
      />

      {updateModal && (
        <LeadUpdateModal
          open={updateModal}
          lead={selectedItem}
          onClose={() => { setUpdateModal(false); setSelectedItem(null) }}
          refresh={() => { fetchLeads(); fetchStats() }}
        />
      )}
    </div>
  )
}

export default LeadsListing
