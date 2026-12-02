import React, { useState, useEffect, useCallback } from 'react'
import {
  Building2, CheckCircle, XCircle, Clock, AlertCircle,
  IndianRupee, Download, FileText, TrendingUp, RefreshCw,
} from 'lucide-react'
import { Table, Select, Empty, Modal } from 'antd'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import jsPDF from 'jspdf'
import 'jspdf-autotable'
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

/* ─── Summary Card ─── */
const SCard = ({ label, value, Icon, color }) => {
  const pal = {
    blue:   ['bg-blue-50',   'text-blue-600',   'border-blue-100'  ],
    green:  ['bg-green-50',  'text-green-600',  'border-green-100' ],
    amber:  ['bg-amber-50',  'text-amber-600',  'border-amber-100' ],
    violet: ['bg-violet-50', 'text-violet-600', 'border-violet-100'],
  }[color] || ['bg-blue-50', 'text-blue-600', 'border-blue-100']
  return (
    <div className={`bg-white rounded-xl border ${pal[2]} p-4 flex items-center gap-3 shadow-sm`}>
      <div className={`w-9 h-9 rounded-xl ${pal[0]} flex items-center justify-center`}>
        <Icon className={`w-4 h-4 ${pal[1]}`} />
      </div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-lg font-bold text-gray-800">{value}</p>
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
          <button onClick={onClose} className="flex-1 border border-gray-300 rounded-lg py-2 text-sm font-medium text-gray-600 hover:bg-gray-50">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-lg py-2 text-sm font-semibold">
            {loading ? 'Saving…' : 'Confirm Payment'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

/* ══════════════════════════════════════════════
   COMPANY BILLING REPORT
══════════════════════════════════════════════ */
export default function CompanyBillingReport() {
  const [companies, setCompanies]     = useState([])
  const [selectedId, setSelectedId]   = useState('')
  const [data, setData]               = useState([])
  const [loading, setLoading]         = useState(false)
  const [markRecord, setMarkRecord]   = useState(null)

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

  /* ── load subscriptions for selected company ── */
  const fetchData = useCallback(async () => {
    if (!selectedId) return
    setLoading(true)
    try {
      const res = await getRequest(`subscription?tenantId=${selectedId}&isPagination=false`)
      const d   = res?.data?.data
      const list = d?.subscriptions || (Array.isArray(d) ? d : [])
      setData(list)
    } catch {
      toast.error('Failed to load company billing data')
    } finally {
      setLoading(false)
    }
  }, [selectedId])

  useEffect(() => { fetchData() }, [fetchData])

  /* ── Summary ── */
  const totalAmt  = data.reduce((s, r) => s + Number(r.totalAmount || 0), 0)
  const paidAmt   = data.filter(r => r.paidStatus === 'PAID').reduce((s, r) => s + Number(r.totalAmount || 0), 0)
  const pendAmt   = data.filter(r => r.paidStatus !== 'PAID').reduce((s, r) => s + Number(r.totalAmount || 0), 0)
  const activePlan = data.find(r => r.status === 'ACTIVE')?.currentPlan?.name || '—'

  /* ── Export Excel ── */
  const exportExcel = () => {
    if (!data.length) return toast.error('No data to export')
    const rows = data.map((r, i) => ({
      Sr: i + 1,
      'Plan Name': r.currentPlan?.name || '',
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
    XLSX.utils.book_append_sheet(wb, ws, 'Company Billing')
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    saveAs(new Blob([buf], { type: 'application/octet-stream' }), `company-billing-${selectedId}-${dayjs().format('YYYY-MM-DD')}.xlsx`)
  }

  /* ── Export PDF ── */
  const exportPDF = () => {
    if (!data.length) return toast.error('No data to export')
    const doc = new jsPDF({ orientation: 'landscape' })
    const companyLabel = companies.find(c => c._id === selectedId)?.schoolName || companies.find(c => c._id === selectedId)?.name || selectedId
    doc.setFontSize(14)
    doc.text(`Company Billing Report — ${companyLabel}`, 14, 15)
    doc.setFontSize(9)
    doc.text(`Generated: ${dayjs().format('DD MMM YYYY HH:mm')}`, 14, 22)
    doc.autoTable({
      startY: 28,
      head: [['Sr', 'Plan', 'Cycle', 'Amount', 'Status', 'Payment', 'Billing Month', 'Due Date', 'Paid Date', 'Ref']],
      body: data.map((r, i) => [
        i + 1,
        r.currentPlan?.name || '',
        r.currentPlan?.billingCycle || '',
        fmt(r.totalAmount),
        r.status || '',
        r.paidStatus || '',
        r.billingMonth ? dayjs(r.billingMonth).format('MMM YYYY') : '',
        r.dueDate ? dayjs(r.dueDate).format('DD MMM YYYY') : '',
        r.paidDate ? dayjs(r.paidDate).format('DD MMM YYYY') : '',
        r.paymentRef || '',
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [59, 130, 246] },
    })
    doc.save(`company-billing-${companyLabel}-${dayjs().format('YYYY-MM-DD')}.pdf`)
  }

  /* ── Columns ── */
  const columns = [
    { title: 'Sr', width: 52, render: (_, __, i) => i + 1, align: 'center' },
    { title: 'Plan Name', render: (_, r) => r.currentPlan?.name || <span className="text-gray-400">—</span> },
    { title: 'Billing Cycle', render: (_, r) => r.currentPlan?.billingCycle || '—', width: 110 },
    { title: 'Amount', render: (_, r) => <span className="font-semibold">{fmt(r.totalAmount)}</span>, width: 110 },
    { title: 'Status', render: (_, r) => <Badge status={r.status} map={SUB_CFG} />, width: 100 },
    { title: 'Payment Status', render: (_, r) => <Badge status={r.paidStatus} map={PAID_CFG} />, width: 130 },
    { title: 'Billing Month', render: (_, r) => r.billingMonth ? dayjs(r.billingMonth).format('MMM YYYY') : '—', width: 115 },
    { title: 'Due Date', render: (_, r) => r.dueDate ? dayjs(r.dueDate).format('DD MMM YYYY') : '—', width: 110 },
    { title: 'Paid Date', render: (_, r) => r.paidDate ? dayjs(r.paidDate).format('DD MMM YYYY') : '—', width: 110 },
    { title: 'Payment Ref', render: (_, r) => r.paymentRef || <span className="text-gray-400">—</span>, width: 130 },
    {
      title: 'Action',
      fixed: 'right',
      width: 110,
      render: (_, r) =>
        r.paidStatus !== 'PAID' ? (
          <button onClick={() => setMarkRecord(r)} className="bg-green-600 hover:bg-green-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg">
            Mark Paid
          </button>
        ) : <span className="text-xs text-gray-400">—</span>,
    },
  ]

  return (
    <div className="p-5 space-y-5 min-h-screen bg-gray-50">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">CRM-wise Report</h1>
            <p className="text-xs text-gray-500">View billing history for a specific company</p>
          </div>
        </div>
        {selectedId && (
          <div className="flex gap-2">
            <button onClick={fetchData} className="flex items-center gap-1.5 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium px-3 py-2 rounded-lg">
              <RefreshCw size={14} /> Refresh
            </button>
            <button onClick={exportExcel} className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold px-3 py-2 rounded-lg">
              <Download size={14} /> Excel
            </button>
            <button onClick={exportPDF} className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold px-3 py-2 rounded-lg">
              <FileText size={14} /> PDF
            </button>
          </div>
        )}
      </div>

      {/* Company Selector */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
        <label className="block text-sm font-medium text-gray-700 mb-2">Select Company</label>
        <Select
          showSearch
          allowClear
          placeholder="Choose a company to view their billing history…"
          value={selectedId || undefined}
          onChange={(v) => { setSelectedId(v || ''); setData([]) }}
          optionFilterProp="children"
          className="w-full md:w-96"
          size="large"
        >
          {companies.map((c) => (
            <Option key={c._id} value={c._id}>{c.schoolName || c.name || c._id}</Option>
          ))}
        </Select>
      </div>

      {/* Summary Cards — only after company selected */}
      {selectedId && !loading && data.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <SCard label="Total Amount"  value={fmt(totalAmt)}  Icon={IndianRupee}  color="blue"   />
          <SCard label="Paid"          value={fmt(paidAmt)}   Icon={CheckCircle}  color="green"  />
          <SCard label="Pending"       value={fmt(pendAmt)}   Icon={Clock}        color="amber"  />
          <SCard label="Active Plan"   value={activePlan}     Icon={TrendingUp}   color="violet" />
        </div>
      )}

      {/* Table */}
      {selectedId && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <Table
            dataSource={data}
            columns={columns}
            rowKey="_id"
            loading={loading}
            pagination={{ pageSize: 20, showTotal: (t) => `Total ${t} records`, showSizeChanger: false }}
            scroll={{ x: 1300 }}
            size="middle"
            locale={{ emptyText: <Empty description="No billing records for this company" /> }}
          />
        </div>
      )}

      {!selectedId && (
        <div className="bg-white rounded-xl border border-dashed border-gray-300 p-16 flex flex-col items-center gap-3">
          <Building2 className="w-12 h-12 text-gray-300" />
          <p className="text-gray-400 text-sm">Select a company above to view their billing history</p>
        </div>
      )}

      <MarkPaidModal
        open={!!markRecord}
        record={markRecord}
        onClose={() => setMarkRecord(null)}
        onSuccess={fetchData}
      />
    </div>
  )
}
