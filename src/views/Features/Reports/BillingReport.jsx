import React, { useState, useEffect, useCallback } from 'react'
import {
  BarChart2, Download, CheckCircle, XCircle, Clock,
  AlertCircle, IndianRupee, TrendingUp, RefreshCw, FileText,
} from 'lucide-react'
import { Table, Pagination, Empty, Select, Modal } from 'antd'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { getRequest, patchRequest } from '../../../Helpers'

const { Option } = Select

/* ─── Helpers ─── */
const tenantName = (row) => row?.tenantDetails?.name || row?.tenantDetails?.schoolName || '—'

const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`

const PAID_CFG = {
  PAID:    { bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-200',  icon: <CheckCircle size={11} />,  label: 'Paid'    },
  UNPAID:  { bg: 'bg-red-50',    text: 'text-red-700',    border: 'border-red-200',    icon: <XCircle size={11} />,      label: 'Unpaid'  },
  PENDING: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', icon: <Clock size={11} />,        label: 'Pending' },
  OVERDUE: { bg: 'bg-rose-50',   text: 'text-rose-700',   border: 'border-rose-200',   icon: <AlertCircle size={11} />,  label: 'Overdue' },
}

const SUB_CFG = {
  ACTIVE:    { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', label: 'Active'    },
  EXPIRED:   { bg: 'bg-gray-50',    text: 'text-gray-600',    border: 'border-gray-200',    label: 'Expired'   },
  CANCELLED: { bg: 'bg-red-50',     text: 'text-red-600',     border: 'border-red-200',     label: 'Cancelled' },
  PENDING:   { bg: 'bg-yellow-50',  text: 'text-yellow-700',  border: 'border-yellow-200',  label: 'Pending'   },
  TRIAL:     { bg: 'bg-blue-50',    text: 'text-blue-700',    border: 'border-blue-200',    label: 'Trial'     },
}

const Badge = ({ status, map }) => {
  const c = map[status] || { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', label: status || '—', icon: null }
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${c.bg} ${c.text} ${c.border}`}>
      {c.icon}{c.label}
    </span>
  )
}

/* ─── KPI Card ─── */
const KPI = ({ label, value, sub, Icon, color }) => {
  const pal = {
    green:  ['bg-green-50',  'text-green-600',  'border-green-100' ],
    red:    ['bg-red-50',    'text-red-600',    'border-red-100'   ],
    blue:   ['bg-blue-50',   'text-blue-600',   'border-blue-100'  ],
    amber:  ['bg-amber-50',  'text-amber-600',  'border-amber-100' ],
    violet: ['bg-violet-50', 'text-violet-600', 'border-violet-100'],
  }[color] || ['bg-blue-50', 'text-blue-600', 'border-blue-100']
  return (
    <div className={`bg-white rounded-xl border ${pal[2]} p-4 flex items-center gap-3 shadow-sm`}>
      <div className={`w-10 h-10 rounded-xl ${pal[0]} flex items-center justify-center flex-shrink-0`}>
        <Icon className={`w-5 h-5 ${pal[1]}`} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500 font-medium">{label}</p>
        <p className="text-xl font-bold text-gray-800 leading-tight truncate">{value}</p>
        {sub && <p className="text-[11px] text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}

/* ─── Mark Paid Modal ─── */
const MarkPaidModal = ({ open, record, onClose, onSuccess }) => {
  const [paidDate, setPaidDate]     = useState(dayjs().format('YYYY-MM-DD'))
  const [paymentRef, setPaymentRef] = useState('')
  const [loading, setLoading]       = useState(false)

  useEffect(() => {
    if (open) { setPaidDate(dayjs().format('YYYY-MM-DD')); setPaymentRef('') }
  }, [open])

  const handleSubmit = async () => {
    if (!paidDate) return toast.error('Select paid date')
    setLoading(true)
    try {
      await patchRequest({ url: `subscription/${record._id}/mark-paid`, cred: { paidDate, paymentRef } })
      toast.success('Marked as paid')
      onSuccess()
      onClose()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onCancel={onClose} footer={null} title="Mark as Paid" width={420} destroyOnClose>
      <div className="space-y-4 py-2">
        {record && (
          <div className="bg-blue-50 rounded-lg p-3 text-sm">
            <p className="font-semibold text-blue-800">{tenantName(record)}</p>
            <p className="text-blue-600 text-xs mt-0.5">{record.currentPlan?.name} · {fmt(record.totalAmount)}</p>
          </div>
        )}
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Paid Date <span className="text-red-500">*</span></label>
          <input
            type="date"
            value={paidDate}
            onChange={(e) => setPaidDate(e.target.value)}
            max={dayjs().format('YYYY-MM-DD')}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Payment Reference</label>
          <input
            type="text"
            value={paymentRef}
            onChange={(e) => setPaymentRef(e.target.value)}
            placeholder="Txn ID / Cheque No / Reference"
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
        <div className="flex gap-3 pt-1">
          <button
            onClick={onClose}
            className="flex-1 border border-gray-300 rounded-lg py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg py-2 text-sm font-semibold"
          >
            {loading ? 'Saving…' : 'Confirm Payment'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

/* ══════════════════════════════════════════════
   BILLING REPORT
══════════════════════════════════════════════ */
export default function BillingReport() {
  const [data, setData]           = useState([])
  const [total, setTotal]         = useState(0)
  const [loading, setLoading]     = useState(false)
  const [companies, setCompanies] = useState([])

  /* filters */
  const [page, setPage]             = useState(1)
  const [limit]                     = useState(15)
  const [filterTenant, setTenant]   = useState('')
  const [filterPaid, setPaid]       = useState('')
  const [filterStatus, setStatus]   = useState('')
  const [filterMonth, setMonth]     = useState('')

  /* mark paid */
  const [markRecord, setMarkRecord] = useState(null)

  /* ── load companies ── */
  useEffect(() => {
    getRequest('platform/companies?isPagination=false')
      .then((res) => {
        const payload = res?.data?.data ?? res?.data
        const list = Array.isArray(payload) ? payload : (payload?.list || [])
        setCompanies(list)
      })
      .catch(() => {})
  }, [])

  /* ── load subscriptions ── */
  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ isPagination: 'true', page, limit })
      if (filterTenant) params.set('tenantId', filterTenant)
      if (filterPaid)   params.set('paidStatus', filterPaid)
      if (filterStatus) params.set('status', filterStatus)
      if (filterMonth)  params.set('billingMonth', filterMonth)
      const res = await getRequest(`subscription?${params}`)
      const d   = res?.data?.data
      setData(d?.subscriptions || [])
      setTotal(d?.total || 0)
    } catch {
      toast.error('Failed to load billing data')
    } finally {
      setLoading(false)
    }
  }, [page, limit, filterTenant, filterPaid, filterStatus, filterMonth])

  useEffect(() => { fetchData() }, [fetchData])

  /* reset page when filters change */
  const handleFilterChange = (setter) => (val) => { setter(val); setPage(1) }

  /* ── KPIs ── */
  const totalBilled    = data.reduce((s, r) => s + Number(r.totalAmount || 0), 0)
  const totalCollected = data.filter(r => r.paidStatus === 'PAID').reduce((s, r) => s + Number(r.totalAmount || 0), 0)
  const totalPending   = data.filter(r => r.paidStatus !== 'PAID').reduce((s, r) => s + Number(r.totalAmount || 0), 0)

  /* ── Export ── */
  const exportExcel = () => {
    if (!data.length) return toast.error('No data to export')
    const rows = data.map((r, i) => ({
      Sr: i + 1,
      Company: tenantName(r),
      Subdomain: r.tenantDetails?.subdomain || '',
      Plan: r.currentPlan?.name || '',
      'Billing Cycle': r.currentPlan?.billingCycle || '',
      Amount: r.totalAmount || 0,
      Status: r.status || '',
      'Payment Status': r.paidStatus || '',
      'Billing Month': r.billingMonth ? dayjs(r.billingMonth).format('MMM YYYY') : '',
      'Due Date': r.dueDate ? dayjs(r.dueDate).format('DD MMM YYYY') : '',
      'Paid Date': r.paidDate ? dayjs(r.paidDate).format('DD MMM YYYY') : '',
      'Payment Ref': r.paymentRef || '',
    }))
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Billing Report')
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    saveAs(new Blob([buf], { type: 'application/octet-stream' }), `billing-report-${dayjs().format('YYYY-MM-DD')}.xlsx`)
  }

  /* ── Table columns ── */
  const columns = [
    { title: 'Sr', width: 52, render: (_, __, i) => (page - 1) * limit + i + 1, align: 'center' },
    {
      title: 'Company',
      render: (_, r) => (
        <div>
          <p className="font-semibold text-gray-800 text-sm leading-tight">{tenantName(r)}</p>
          {r.tenantDetails?.subdomain && <p className="text-xs text-gray-400">{r.tenantDetails.subdomain}</p>}
        </div>
      ),
    },
    { title: 'Plan', render: (_, r) => r.currentPlan?.name || <span className="text-gray-400">—</span> },
    { title: 'Billing Cycle', render: (_, r) => r.currentPlan?.billingCycle || '—', width: 110 },
    { title: 'Amount', render: (_, r) => <span className="font-semibold">{fmt(r.totalAmount)}</span>, width: 110 },
    { title: 'Status', render: (_, r) => <Badge status={r.status} map={SUB_CFG} />, width: 100 },
    { title: 'Payment', render: (_, r) => <Badge status={r.paidStatus} map={PAID_CFG} />, width: 100 },
    {
      title: 'Billing Month',
      render: (_, r) => r.billingMonth ? dayjs(r.billingMonth).format('MMM YYYY') : '—',
      width: 115,
    },
    {
      title: 'Due Date',
      render: (_, r) => r.dueDate ? dayjs(r.dueDate).format('DD MMM YYYY') : '—',
      width: 110,
    },
    {
      title: 'Paid Date',
      render: (_, r) => r.paidDate ? dayjs(r.paidDate).format('DD MMM YYYY') : '—',
      width: 110,
    },
    {
      title: 'Action',
      fixed: 'right',
      width: 110,
      render: (_, r) =>
        r.paidStatus !== 'PAID' ? (
          <button
            onClick={() => setMarkRecord(r)}
            className="bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg"
          >
            Mark Paid
          </button>
        ) : (
          <span className="text-xs text-gray-400">—</span>
        ),
    },
  ]

  return (
    <div className="p-5 space-y-5 min-h-screen bg-gray-50">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
            <BarChart2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Billing Report</h1>
            <p className="text-xs text-gray-500">All subscription billing records</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchData} className="flex items-center gap-1.5 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium px-3 py-2 rounded-lg">
            <RefreshCw size={14} /> Refresh
          </button>
          <button onClick={exportExcel} className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-3 py-2 rounded-lg">
            <Download size={14} /> Export Excel
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPI label="Total Billed"     value={fmt(totalBilled)}    sub={`${total} records`}   Icon={IndianRupee}  color="blue"  />
        <KPI label="Collected"        value={fmt(totalCollected)}  sub="paidStatus = PAID"    Icon={CheckCircle}  color="green" />
        <KPI label="Pending / Unpaid" value={fmt(totalPending)}    sub="not yet paid"         Icon={Clock}        color="amber" />
        <KPI label="Total Records"    value={total}                sub="this query"           Icon={FileText}     color="violet"/>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
        <div className="flex flex-wrap gap-3">
          <Select
            showSearch
            allowClear
            placeholder="All Companies"
            value={filterTenant || undefined}
            onChange={handleFilterChange(setTenant)}
            optionFilterProp="children"
            className="w-52"
          >
            {companies.map((c) => (
              <Option key={c._id} value={c._id}>{c.schoolName || c.name || c._id}</Option>
            ))}
          </Select>

          <Select
            allowClear
            placeholder="Payment Status"
            value={filterPaid || undefined}
            onChange={handleFilterChange(setPaid)}
            className="w-44"
          >
            {['PAID', 'UNPAID', 'PENDING', 'OVERDUE'].map(s => <Option key={s} value={s}>{s}</Option>)}
          </Select>

          <Select
            allowClear
            placeholder="Subscription Status"
            value={filterStatus || undefined}
            onChange={handleFilterChange(setStatus)}
            className="w-48"
          >
            {['ACTIVE', 'EXPIRED', 'CANCELLED', 'PENDING', 'TRIAL'].map(s => <Option key={s} value={s}>{s}</Option>)}
          </Select>

          <input
            type="month"
            value={filterMonth}
            onChange={(e) => { setMonth(e.target.value); setPage(1) }}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          />

          {(filterTenant || filterPaid || filterStatus || filterMonth) && (
            <button
              onClick={() => { setTenant(''); setPaid(''); setStatus(''); setMonth(''); setPage(1) }}
              className="text-sm text-red-500 hover:text-red-700 font-medium flex items-center gap-1"
            >
              <XCircle size={14} /> Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <Table
          dataSource={data}
          columns={columns}
          rowKey="_id"
          loading={loading}
          pagination={false}
          scroll={{ x: 1200 }}
          size="middle"
          locale={{ emptyText: <Empty description="No billing records found" /> }}
        />
      </div>

      {/* Pagination */}
      {total > limit && (
        <div className="flex justify-end">
          <Pagination
            current={page}
            pageSize={limit}
            total={total}
            onChange={setPage}
            showTotal={(t) => `Total ${t} records`}
            showSizeChanger={false}
          />
        </div>
      )}

      {/* Mark Paid Modal */}
      <MarkPaidModal
        open={!!markRecord}
        record={markRecord}
        onClose={() => setMarkRecord(null)}
        onSuccess={fetchData}
      />
    </div>
  )
}
