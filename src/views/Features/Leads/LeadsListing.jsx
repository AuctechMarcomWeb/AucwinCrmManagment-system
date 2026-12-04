import React, { useState, useEffect } from 'react'
import {
  Users, Eye, Trash2, RefreshCw, TrendingUp,
  Phone, Mail, Building2,
} from 'lucide-react'
import { Tag, Tooltip, Pagination, Empty, Select } from 'antd'
import toast from 'react-hot-toast'
import { deleteRequest, getRequest, patchRequest } from '../../../Helpers'
import DeleteModal from '../../../components/DeleteModal/DeleteModal'
import Loader from '../../../components/Loading/Loader'
import LeadDetailModal from './LeadDetailModal'

const { Option } = Select

/* ── Status config ─────────────────────────── */
const STATUS_CFG = {
  new:            { color: 'blue',    label: 'New'            },
  contacted:      { color: 'orange',  label: 'Contacted'      },
  demo_scheduled: { color: 'purple',  label: 'Demo Scheduled' },
  demo_done:      { color: 'cyan',    label: 'Demo Done'      },
  converted:      { color: 'green',   label: 'Converted'      },
  lost:           { color: 'red',     label: 'Lost'           },
  junk:           { color: 'default', label: 'Junk'           },
}
const SOURCE_LABEL = {
  website: 'Website', referral: 'Referral', social_media: 'Social Media',
  facebook: 'Facebook', phone: 'Phone', walk_in: 'Walk-In',
  advertisement: 'Advertisement', other: 'Other',
}

/* ── Stat Card ─────────────────────────────── */
function MiniStat({ label, value, color = 'blue' }) {
  const cls = {
    blue:   'bg-blue-50   text-blue-700   border-blue-100',
    green:  'bg-emerald-50 text-emerald-700 border-emerald-100',
    orange: 'bg-orange-50  text-orange-700  border-orange-100',
    purple: 'bg-purple-50  text-purple-700  border-purple-100',
  }[color] || 'bg-slate-50 text-slate-700 border-slate-100'
  return (
    <div className={`rounded-xl border px-4 py-3 ${cls}`}>
      <p className="text-xs font-medium opacity-70">{label}</p>
      <p className="text-2xl font-bold leading-tight mt-0.5">{value ?? 0}</p>
    </div>
  )
}

/* ── Main ──────────────────────────────────── */
const LeadsListing = () => {
  const [data,    setData]    = useState([])
  const [stats,   setStats]   = useState({})
  const [loading, setLoading] = useState(false)
  const [page,    setPage]    = useState(1)
  const [limit,   setLimit]   = useState(10)
  const [total,   setTotal]   = useState(0)

  const [search,   setSearch]   = useState('')
  const [status,   setStatus]   = useState('')
  const [source,   setSource]   = useState('')

  const [selected,        setSelected]        = useState(null)
  const [modalOpen,       setModalOpen]       = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteLoading,   setDeleteLoading]   = useState(false)

  /* ── Fetch leads ── */
  const fetchLeads = () => {
    setLoading(true)
    const p = { page, limit, isPagination: true }
    if (search) p.search = search
    if (status) p.status = status
    if (source) p.source = source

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

  useEffect(() => { fetchLeads() }, [page, limit, search, status, source])
  useEffect(() => { fetchStats() }, [])

  /* ── Delete ── */
  const confirmDelete = async () => {
    if (!selected) return
    setDeleteLoading(true)
    try {
      await deleteRequest(`crm-leads/${selected._id}`)
      toast.success('Lead deleted')
      setShowDeleteModal(false)
      setSelected(null)
      fetchLeads()
      fetchStats()
    } catch { toast.error('Delete failed') }
    finally  { setDeleteLoading(false) }
  }

  const clear = () => { setSearch(''); setStatus(''); setSource(''); setPage(1) }

  return (
    <div className="min-h-screen space-y-4">

      {/* Header */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 flex justify-between items-center flex-wrap gap-3">
        <div>
          <h1 className="text-lg font-semibold flex items-center gap-2 text-gray-800">
            <Users size={20} className="text-[#e24028]" />
            Leads &amp; Registrations
          </h1>
          <p className="text-sm text-gray-500">Businesses interested in using the CRM — Total: {total}</p>
        </div>
        <button
          onClick={() => { fetchLeads(); fetchStats() }}
          className="border border-gray-200 hover:bg-gray-50 text-gray-600 px-3 py-2 rounded-lg flex items-center gap-2 text-sm transition"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <MiniStat label="Total"         value={stats.total}           color="blue"   />
        <MiniStat label="New"           value={stats.new}             color="blue"   />
        <MiniStat label="Demo Scheduled" value={stats.demo_scheduled} color="purple" />
        <MiniStat label="Converted"     value={stats.converted}       color="green"  />
        <MiniStat label="Trial Requests" value={stats.trial_requested} color="orange" />
        <MiniStat label="This Month"    value={stats.this_month}      color="blue"   />
      </div>

      {/* Conversion rate */}
      {stats.total > 0 && (
        <div className="bg-white rounded-xl border border-emerald-100 px-4 py-3 flex items-center gap-3">
          <TrendingUp size={18} className="text-emerald-600" />
          <span className="text-sm font-medium text-slate-700">
            Conversion Rate:{' '}
            <span className="text-emerald-700 font-bold">{stats.conversion_rate}%</span>
          </span>
          <span className="text-xs text-slate-400">
            ({stats.converted} converted out of {stats.total})
          </span>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-3 rounded-xl border border-gray-200 flex flex-wrap gap-3 items-center">
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          placeholder="Search name, email, company…"
          className="h-9 px-3 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73] w-56"
        />
        <Select
          value={status || undefined}
          onChange={(v) => { setStatus(v || ''); setPage(1) }}
          allowClear placeholder="Status" size="middle" style={{ width: 150 }}
        >
          {Object.entries(STATUS_CFG).map(([v, c]) => (
            <Option key={v} value={v}>{c.label}</Option>
          ))}
        </Select>
        <Select
          value={source || undefined}
          onChange={(v) => { setSource(v || ''); setPage(1) }}
          allowClear placeholder="Source" size="middle" style={{ width: 140 }}
        >
          {Object.entries(SOURCE_LABEL).map(([v, l]) => (
            <Option key={v} value={v}>{l}</Option>
          ))}
        </Select>
        {(search || status || source) && (
          <button onClick={clear} className="text-xs text-red-500 hover:text-red-700 underline">
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto relative min-h-[200px]">
        {loading && (
          <div className="absolute inset-0 z-10 bg-white/70 flex flex-col items-center justify-center">
            <Loader /><p className="text-sm text-gray-400 mt-2">Loading…</p>
          </div>
        )}

        <table className="w-full text-sm border-collapse">
          <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wide">
            <tr>
              <th className="px-4 py-3 text-center w-12">Sr.</th>
              <th className="px-4 py-3 text-left">Contact</th>
              <th className="px-4 py-3 text-left">Company</th>
              <th className="px-4 py-3 text-center">Source</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-center">Trial</th>
              <th className="px-4 py-3 text-center">Date</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {!loading && data.length === 0 && (
              <tr>
                <td colSpan={8}>
                  <div className="flex items-center justify-center py-12 text-gray-400">
                    <Empty description="No leads found" />
                  </div>
                </td>
              </tr>
            )}
            {data.map((row, i) => (
              <tr
                key={row._id}
                className="hover:bg-gray-50 cursor-pointer transition"
                onClick={() => { setSelected(row); setModalOpen(true) }}
              >
                {/* Sr */}
                <td className="px-4 py-3 text-center text-gray-500">
                  {(page - 1) * limit + i + 1}
                </td>

                {/* Contact */}
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-800 leading-tight">{row.full_name}</p>
                  {row.email && (
                    <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                      <Mail size={10} /> {row.email}
                    </p>
                  )}
                  {row.phone && (
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <Phone size={10} /> {row.phone}
                    </p>
                  )}
                </td>

                {/* Company */}
                <td className="px-4 py-3">
                  {row.company_name
                    ? <div className="flex items-center gap-1.5">
                        <Building2 size={13} className="text-gray-400 flex-shrink-0" />
                        <span className="text-sm text-gray-700">{row.company_name}</span>
                      </div>
                    : <span className="text-gray-400 text-xs">—</span>}
                </td>

                {/* Source */}
                <td className="px-4 py-3 text-center">
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                    {SOURCE_LABEL[row.source] || row.source || '—'}
                  </span>
                </td>

                {/* Status */}
                <td className="px-4 py-3 text-center">
                  <Tag color={STATUS_CFG[row.status]?.color || 'default'} className="text-xs">
                    {STATUS_CFG[row.status]?.label || row.status}
                  </Tag>
                </td>

                {/* Trial */}
                <td className="px-4 py-3 text-center">
                  {row.trial_requested
                    ? <span className="text-xs bg-orange-50 text-orange-600 border border-orange-200 px-2 py-0.5 rounded-full font-medium">Yes</span>
                    : <span className="text-xs text-gray-400">No</span>}
                </td>

                {/* Date */}
                <td className="px-4 py-3 text-center">
                  <span className="text-xs text-gray-500">
                    {row.created_at
                      ? new Date(row.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                      : '—'}
                  </span>
                </td>

                {/* Actions */}
                <td className="px-4 py-3 text-center" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-center gap-1.5">
                    <Tooltip title="View">
                      <button
                        onClick={() => { setSelected(row); setModalOpen(true) }}
                        className="w-8 h-8 flex items-center justify-center rounded-full text-green-600 hover:bg-green-100 transition"
                      >
                        <Eye size={14} />
                      </button>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <button
                        onClick={() => { setSelected(row); setShowDeleteModal(true) }}
                        className="w-8 h-8 flex items-center justify-center rounded-full text-red-500 hover:bg-red-50 transition"
                      >
                        <Trash2 size={14} />
                      </button>
                    </Tooltip>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!loading && data.length > 0 && (
          <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
            </p>
            <Pagination
              current={page} pageSize={limit} total={total}
              pageSizeOptions={['10','20','50']} showSizeChanger
              onChange={setPage}
              onShowSizeChange={(_, s) => { setLimit(s); setPage(1) }}
              size="small"
            />
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {modalOpen && (
        <LeadDetailModal
          open={modalOpen}
          data={selected}
          onClose={() => { setModalOpen(false); setSelected(null) }}
          onRefresh={() => { fetchLeads(); fetchStats() }}
        />
      )}

      {/* Delete Modal */}
      <DeleteModal
        open={showDeleteModal}
        title="Delete Lead"
        description="This action cannot be undone."
        itemName={selected?.full_name}
        loading={deleteLoading}
        onConfirm={confirmDelete}
        onCancel={() => { setShowDeleteModal(false); setSelected(null) }}
      />
    </div>
  )
}

export default LeadsListing
