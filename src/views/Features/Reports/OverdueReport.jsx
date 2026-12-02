import React, { useState, useEffect, useCallback } from 'react'
import {
  AlertTriangle, CheckCircle, RefreshCw, IndianRupee,
  Clock, Download, XCircle, AlertCircle,
} from 'lucide-react'
import { Table, Empty, Modal } from 'antd'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { getRequest, patchRequest } from '../../../Helpers'

/* ─── Helpers ─── */
const tenantName = (row) => row?.tenantDetails?.name || row?.tenantDetails?.schoolName || '—'
const fmt = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`

const overdueDays = (dueDate) => {
  if (!dueDate) return 0
  const diff = dayjs().diff(dayjs(dueDate), 'day')
  return diff > 0 ? diff : 0
}

const PAID_CFG = {
  UNPAID:  { bg: 'bg-red-50',    text: 'text-red-700',    border: 'border-red-200',    icon: <XCircle size={11} />,      label: 'Unpaid'  },
  PENDING: { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', icon: <Clock size={11} />,        label: 'Pending' },
  OVERDUE: { bg: 'bg-rose-50',   text: 'text-rose-700',   border: 'border-rose-200',   icon: <AlertCircle size={11} />,  label: 'Overdue' },
}

const PaidBadge = ({ status }) => {
  const c = PAID_CFG[status] || PAID_CFG.OVERDUE
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold border ${c.bg} ${c.text} ${c.border}`}>
      {c.icon}{c.label}
    </span>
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
            <p className="text-xs text-rose-500 mt-0.5 font-medium">
              {overdueDays(record.dueDate)} days overdue
            </p>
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
          <button onClick={onClose} className="flex-1 border border-gray-300 rounded-lg py-2 text-sm font-medium text-gray-600 hover:bg-gray-50">Cancel</button>
          <button onClick={handleSubmit} disabled={loading} className="flex-1 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white rounded-lg py-2 text-sm font-semibold">
            {loading ? 'Saving…' : 'Confirm Payment'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

/* ══════════════════════════════════════════════
   OVERDUE REPORT
══════════════════════════════════════════════ */
export default function OverdueReport() {
  const [data, setData]           = useState([])
  const [loading, setLoading]     = useState(false)
  const [markRecord, setMarkRecord] = useState(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      // Fetch all subscriptions (not paginated) and filter client-side
      // because OVERDUE may not be set in DB — we check dueDate < today + paidStatus != PAID
      const res = await getRequest('subscription?isPagination=false')
      const d   = res?.data?.data
      const all = d?.subscriptions || (Array.isArray(d) ? d : [])

      const today = dayjs()
      const overdue = all.filter(r => {
        // Already marked OVERDUE
        if (r.paidStatus === 'OVERDUE') return true
        // UNPAID or PENDING with past due date
        if (['UNPAID', 'PENDING'].includes(r.paidStatus)) {
          if (r.dueDate && today.isAfter(dayjs(r.dueDate))) return true
        }
        // Active subscription with no payment
        if (r.status === 'ACTIVE' && r.paidStatus !== 'PAID') {
          if (r.dueDate && today.isAfter(dayjs(r.dueDate))) return true
        }
        return false
      })

      // Sort by overdue days desc
      overdue.sort((a, b) => overdueDays(b.dueDate) - overdueDays(a.dueDate))
      setData(overdue)
    } catch {
      toast.error('Failed to load overdue data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const totalAmount = data.reduce((s, r) => s + Number(r.totalAmount || 0), 0)

  /* ── Export ── */
  const exportExcel = () => {
    if (!data.length) return toast.error('No data to export')
    const rows = data.map((r, i) => ({
      Sr: i + 1,
      Company: tenantName(r),
      Subdomain: r.tenantDetails?.subdomain || '',
      Plan: r.currentPlan?.name || '',
      Amount: r.totalAmount || 0,
      'Billing Month': r.billingMonth ? dayjs(r.billingMonth).format('MMM YYYY') : '',
      'Due Date': r.dueDate ? dayjs(r.dueDate).format('DD MMM YYYY') : '',
      'Overdue Days': overdueDays(r.dueDate),
      'Payment Status': r.paidStatus || '',
    }))
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Overdue Report')
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    saveAs(new Blob([buf], { type: 'application/octet-stream' }), `overdue-report-${dayjs().format('YYYY-MM-DD')}.xlsx`)
  }

  /* ── Columns ── */
  const columns = [
    { title: 'Sr', width: 52, render: (_, __, i) => i + 1, align: 'center' },
    {
      title: 'Company',
      render: (_, r) => (
        <div>
          <p className="font-semibold text-gray-800 text-sm">{tenantName(r)}</p>
          {r.tenantDetails?.subdomain && <p className="text-xs text-gray-400">{r.tenantDetails.subdomain}</p>}
        </div>
      ),
    },
    { title: 'Plan', render: (_, r) => r.currentPlan?.name || '—' },
    { title: 'Amount', render: (_, r) => <span className="font-semibold text-rose-700">{fmt(r.totalAmount)}</span>, width: 110 },
    { title: 'Billing Month', render: (_, r) => r.billingMonth ? dayjs(r.billingMonth).format('MMM YYYY') : '—', width: 115 },
    {
      title: 'Due Date',
      render: (_, r) => r.dueDate ? (
        <span className="text-red-600 font-medium">{dayjs(r.dueDate).format('DD MMM YYYY')}</span>
      ) : '—',
      width: 115,
    },
    {
      title: 'Overdue Days',
      render: (_, r) => {
        const days = overdueDays(r.dueDate)
        return days > 0 ? (
          <span className="inline-flex items-center gap-1 bg-rose-100 text-rose-700 text-xs font-bold px-2 py-0.5 rounded-full">
            <AlertTriangle size={10} /> {days}d
          </span>
        ) : <span className="text-gray-400 text-xs">Today</span>
      },
      width: 110,
      sorter: (a, b) => overdueDays(b.dueDate) - overdueDays(a.dueDate),
    },
    { title: 'Payment Status', render: (_, r) => <PaidBadge status={r.paidStatus} />, width: 130 },
    {
      title: 'Action',
      fixed: 'right',
      width: 110,
      render: (_, r) => (
        <button onClick={() => setMarkRecord(r)} className="bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg">
          Mark Paid
        </button>
      ),
    },
  ]

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-rose-600 rounded-xl flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-800">Overdue Payments</h1>
            <p className="text-xs text-gray-400">Companies with unpaid / overdue dues</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchData}
            className="flex items-center gap-1.5 border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 text-sm font-medium px-3 py-2 rounded-lg transition">
            <RefreshCw size={13} /> Refresh
          </button>
          <button onClick={exportExcel}
            className="flex items-center gap-1.5 bg-[#0c3b73] hover:bg-[#0a2f5c] text-white text-sm font-semibold px-4 py-2 rounded-lg transition">
            <Download size={13} /> Export Excel
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-rose-50 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-6 h-6 text-rose-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Total Overdue Companies</p>
            <p className="text-3xl font-bold text-rose-700 leading-tight">{data.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center flex-shrink-0">
            <IndianRupee className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Total Overdue Amount</p>
            <p className="text-3xl font-bold text-red-700 leading-tight">{fmt(totalAmount)}</p>
          </div>
        </div>
      </div>

      {/* Alert Banner */}
      {!loading && data.length > 0 && (
        <div className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 mb-4 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-rose-700 font-medium">
            {data.length} {data.length === 1 ? 'company has' : 'companies have'} outstanding payments totalling <span className="font-bold">{fmt(totalAmount)}</span>
          </p>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <Table
          dataSource={data}
          columns={columns}
          rowKey="_id"
          loading={loading}
          pagination={{
            pageSize: 20,
            showTotal: (t) => `Total ${t} overdue records`,
            showSizeChanger: false,
          }}
          scroll={{ x: 900 }}
          size="middle"
          rowClassName={(r) => overdueDays(r.dueDate) > 30 ? 'bg-rose-50/40' : ''}
          locale={{ emptyText: (
            <div className="py-10 text-center">
              <CheckCircle className="w-10 h-10 text-green-400 mx-auto mb-2" />
              <p className="text-sm text-gray-400 font-medium">No overdue payments 🎉</p>
              <p className="text-xs text-gray-300 mt-1">All companies are up to date</p>
            </div>
          )}}
        />
      </div>

      <MarkPaidModal
        open={!!markRecord}
        record={markRecord}
        onClose={() => setMarkRecord(null)}
        onSuccess={fetchData}
      />
    </div>
  )
}
