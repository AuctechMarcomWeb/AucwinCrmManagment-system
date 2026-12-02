import React, { useState, useEffect, useCallback } from 'react'
import {
  Building2, CheckCircle, XCircle, Clock, AlertCircle,
  IndianRupee, Download, FileText, TrendingUp, RefreshCw, CreditCard,
} from 'lucide-react'
import { Table, Select, Tag, Empty, Modal } from 'antd'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import jsPDF from 'jspdf'
import 'jspdf-autotable'
import { getRequest, patchRequest } from '../../../Helpers'

const { Option } = Select

/* ─── Helpers ─── */
const cName = (c) => c?.name || c?.schoolName || c?.subdomain || '—'
const fmt   = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`

/* ─── Status configs ─── */
const PAY_CFG = {
  PAID:    { label: 'Paid',    color: 'success'   },
  UNPAID:  { label: 'Unpaid',  color: 'error'     },
  PENDING: { label: 'Pending', color: 'warning'   },
  OVERDUE: { label: 'Overdue', color: 'error'     },
}
const SUB_CFG = {
  ACTIVE:    { label: 'Active',    color: 'success'    },
  EXPIRED:   { label: 'Expired',   color: 'default'    },
  CANCELLED: { label: 'Cancelled', color: 'error'      },
  PENDING:   { label: 'Pending',   color: 'warning'    },
  TRIAL:     { label: 'Trial',     color: 'processing' },
}

/* ─── KPI Card ─── */
const KPI = ({ label, value, Icon, iconBg, iconColor, borderColor }) => (
  <div className={`bg-white rounded-xl border border-gray-200 border-l-4 ${borderColor} p-3.5 flex items-center gap-3`}>
    <div className={`w-10 h-10 rounded-lg ${iconBg} flex items-center justify-center flex-shrink-0`}>
      <Icon size={18} className={iconColor} />
    </div>
    <div>
      <p className="text-[11px] text-gray-500 font-medium">{label}</p>
      <p className="text-lg font-bold text-gray-800 leading-tight">{value}</p>
    </div>
  </div>
)

/* ─── Mark Paid Modal ─── */
const MarkPaidModal = ({ open, record, onClose, onSuccess }) => {
  const [paidDate,   setPaidDate]   = useState(dayjs().format('YYYY-MM-DD'))
  const [paymentRef, setPaymentRef] = useState('')
  const [loading,    setLoading]    = useState(false)

  useEffect(() => {
    if (open) { setPaidDate(dayjs().format('YYYY-MM-DD')); setPaymentRef('') }
  }, [open])

  const handleSubmit = async () => {
    if (!paidDate) return toast.error('Select paid date')
    setLoading(true)
    try {
      await patchRequest({ url: `subscription/${record._id}/mark-paid`, cred: { paidDate, paymentRef } })
      toast.success('Marked as paid')
      onSuccess(); onClose()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed')
    } finally { setLoading(false) }
  }

  return (
    <Modal open={open} onCancel={onClose} footer={null} title="Mark as Paid" width={420} destroyOnClose>
      <div className="space-y-4 py-2">
        {record && (
          <div className="bg-blue-50 rounded-lg p-3 text-sm border border-blue-100">
            <p className="font-semibold text-blue-800">{record.currentPlan?.name || '—'}</p>
            <p className="text-blue-600 text-xs mt-0.5">{fmt(record.totalAmount)}</p>
          </div>
        )}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            Paid Date <span className="text-red-500">*</span>
          </label>
          <input type="date" value={paidDate} max={dayjs().format('YYYY-MM-DD')}
            onChange={e => setPaidDate(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0c3b73]" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">Payment Reference</label>
          <input type="text" value={paymentRef} placeholder="Txn ID / Cheque No"
            onChange={e => setPaymentRef(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0c3b73]" />
        </div>
        <div className="flex gap-3 pt-1">
          <button onClick={onClose}
            className="flex-1 border border-gray-300 rounded-lg py-2 text-sm font-medium text-gray-600 hover:bg-gray-50">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={loading}
            className="flex-1 bg-[#0c3b73] hover:bg-[#0a2f5c] disabled:opacity-60 text-white rounded-lg py-2 text-sm font-semibold">
            {loading ? 'Saving…' : 'Confirm Payment'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

/* ══════════════════════════════════════════════
   CRM-WISE REPORT
══════════════════════════════════════════════ */
export default function CompanyBillingReport() {
  const [companies,  setCompanies]  = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [data,       setData]       = useState([])
  const [loading,    setLoading]    = useState(false)
  const [markRecord, setMarkRecord] = useState(null)

  /* ── Load companies ── */
  useEffect(() => {
    getRequest('platform/companies?isPagination=false')
      .then(res => {
        const payload = res?.data?.data ?? res?.data
        const list = Array.isArray(payload) ? payload : (payload?.list || payload?.companies || payload?.tenants || [])
        setCompanies(list)
        // Auto-select first company
        if (list.length > 0) setSelectedId(list[0]._id || list[0].id)
      })
      .catch(() => toast.error('Failed to load companies'))
  }, [])

  /* ── Load subscriptions for selected company ── */
  const fetchData = useCallback(async () => {
    if (!selectedId) return
    setLoading(true)
    try {
      const res  = await getRequest(`subscription?tenantId=${selectedId}&isPagination=false`)
      const d    = res?.data?.data
      const list = d?.subscriptions || (Array.isArray(d) ? d : [])
      setData(list)
    } catch {
      toast.error('Failed to load billing data')
      setData([])
    } finally { setLoading(false) }
  }, [selectedId])

  useEffect(() => { fetchData() }, [fetchData])

  /* ── KPIs ── */
  const selectedCompany = companies.find(c => (c._id || c.id) === selectedId)
  const totalAmt  = data.reduce((s, r) => s + Number(r.totalAmount || 0), 0)
  const paidAmt   = data.filter(r => r.paidStatus === 'PAID').reduce((s, r) => s + Number(r.totalAmount || 0), 0)
  const pendAmt   = totalAmt - paidAmt
  const activePlan = data.find(r => r.status === 'ACTIVE')?.currentPlan?.name || '—'
  const paidCount  = data.filter(r => r.paidStatus === 'PAID').length

  /* ── Export Excel ── */
  const exportExcel = () => {
    if (!data.length) return toast.error('No data')
    const rows = data.map((r, i) => ({
      'Sr.':            i + 1,
      'Plan Name':      r.currentPlan?.name || '',
      'Billing Cycle':  r.currentPlan?.billingCycle || '',
      'Amount (₹)':     r.totalAmount || 0,
      'Sub. Status':    r.status || '',
      'Payment Status': r.paidStatus || '',
      'Billing Month':  r.billingMonth ? dayjs(r.billingMonth + '-01').format('MMM YYYY') : '',
      'Due Date':       r.dueDate  ? dayjs(r.dueDate).format('DD MMM YYYY')  : '',
      'Paid Date':      r.paidDate ? dayjs(r.paidDate).format('DD MMM YYYY') : '',
      'Payment Ref':    r.paymentRef || '',
    }))
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Billing')
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    saveAs(new Blob([buf], { type: 'application/octet-stream' }),
      `${cName(selectedCompany)}-billing-${dayjs().format('YYYY-MM-DD')}.xlsx`)
    toast.success('Exported')
  }

  /* ── Export PDF ── */
  const exportPDF = () => {
    if (!data.length) return toast.error('No data')
    const doc = new jsPDF({ orientation: 'landscape' })
    doc.setFontSize(13)
    doc.text(`${cName(selectedCompany)} — Billing Report`, 14, 14)
    doc.setFontSize(8)
    doc.text(`Generated: ${dayjs().format('DD MMM YYYY HH:mm')}`, 14, 20)
    doc.autoTable({
      startY: 25,
      head: [['Sr', 'Plan', 'Cycle', 'Amount', 'Status', 'Payment', 'Month', 'Due Date', 'Paid Date', 'Ref']],
      body: data.map((r, i) => [
        i + 1,
        r.currentPlan?.name || '',
        r.currentPlan?.billingCycle || '',
        fmt(r.totalAmount),
        r.status || '',
        r.paidStatus || '',
        r.billingMonth ? dayjs(r.billingMonth + '-01').format('MMM YYYY') : '',
        r.dueDate  ? dayjs(r.dueDate).format('DD MMM YYYY')  : '',
        r.paidDate ? dayjs(r.paidDate).format('DD MMM YYYY') : '',
        r.paymentRef || '',
      ]),
      styles: { fontSize: 7.5 },
      headStyles: { fillColor: [12, 59, 115] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    })
    doc.save(`${cName(selectedCompany)}-billing-${dayjs().format('YYYY-MM-DD')}.pdf`)
    toast.success('PDF exported')
  }

  /* ── Table columns ── */
  const columns = [
    {
      title: 'Sr.',
      width: 56,
      align: 'center',
      render: (_, __, i) => <span className="text-xs text-gray-400 font-medium">{i + 1}</span>,
    },
    {
      title: 'Plan',
      render: (_, r) => (
        <div>
          <p className="font-semibold text-gray-800 text-sm">{r.currentPlan?.name || <span className="text-gray-400">No plan</span>}</p>
          {r.currentPlan?.billingCycle && (
            <Tag color={r.currentPlan.billingCycle === 'Yearly' ? 'green' : 'blue'} className="text-xs mt-0.5">
              {r.currentPlan.billingCycle}
            </Tag>
          )}
        </div>
      ),
    },
    {
      title: 'Amount',
      width: 120,
      align: 'right',
      render: (_, r) => <span className="font-bold text-gray-800">{fmt(r.totalAmount)}</span>,
      sorter: (a, b) => Number(a.totalAmount || 0) - Number(b.totalAmount || 0),
    },
    {
      title: 'Sub. Status',
      width: 110,
      align: 'center',
      render: (_, r) => {
        const cfg = SUB_CFG[r.status] || { label: r.status || '—', color: 'default' }
        return <Tag color={cfg.color} className="text-xs font-semibold">{cfg.label}</Tag>
      },
    },
    {
      title: 'Payment',
      width: 110,
      align: 'center',
      render: (_, r) => {
        const cfg = PAY_CFG[r.paidStatus] || { label: r.paidStatus || '—', color: 'default' }
        return <Tag color={cfg.color} className="text-xs font-semibold">{cfg.label}</Tag>
      },
    },
    {
      title: 'Billing Month',
      width: 120,
      align: 'center',
      render: (_, r) => r.billingMonth ? (
        <span className="text-xs font-medium text-gray-700 bg-gray-100 px-2 py-0.5 rounded">
          {dayjs(r.billingMonth + '-01').format('MMM YYYY')}
        </span>
      ) : <span className="text-gray-400 text-xs">—</span>,
    },
    {
      title: 'Due Date',
      width: 115,
      align: 'center',
      render: (_, r) => {
        if (!r.dueDate) return <span className="text-gray-400 text-xs">—</span>
        const isOver = dayjs().isAfter(dayjs(r.dueDate)) && r.paidStatus !== 'PAID'
        return (
          <span className={`text-xs font-medium ${isOver ? 'text-rose-600 font-semibold' : 'text-gray-500'}`}>
            {dayjs(r.dueDate).format('DD MMM YYYY')}
          </span>
        )
      },
    },
    {
      title: 'Paid Date',
      width: 115,
      align: 'center',
      render: (_, r) => r.paidDate ? (
        <span className="text-xs text-green-600 font-medium">{dayjs(r.paidDate).format('DD MMM YYYY')}</span>
      ) : <span className="text-gray-300 text-xs">—</span>,
    },
    {
      title: 'Ref',
      width: 120,
      render: (_, r) => r.paymentRef ? (
        <span className="text-xs font-mono text-gray-600 bg-gray-50 px-1.5 py-0.5 rounded border border-gray-200 truncate block max-w-[110px]">
          {r.paymentRef}
        </span>
      ) : <span className="text-gray-300 text-xs">—</span>,
    },
    {
      title: 'Action',
      width: 110,
      align: 'center',
      fixed: 'right',
      render: (_, r) => r.paidStatus !== 'PAID' ? (
        <button onClick={() => setMarkRecord(r)}
          className="bg-[#0c3b73] hover:bg-[#0a2f5c] text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition">
          Mark Paid
        </button>
      ) : (
        <span className="inline-flex items-center gap-1 text-xs text-green-600 font-medium">
          <CheckCircle size={12} /> Done
        </span>
      ),
    },
  ]

  return (
    <div className="min-h-screen">

      {/* ── Header ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#0c3b73] rounded-xl flex items-center justify-center">
            <Building2 size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-800">CRM-wise Report</h1>
            <p className="text-xs text-gray-400">View complete billing history for any company</p>
          </div>
        </div>
        {selectedId && data.length > 0 && (
          <div className="flex gap-2">
            <button onClick={fetchData}
              className="flex items-center gap-1.5 border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 text-sm font-medium px-3 py-2 rounded-lg transition">
              <RefreshCw size={13} /> Refresh
            </button>
            <button onClick={exportExcel}
              className="flex items-center gap-1.5 bg-[#0c3b73] hover:bg-[#0a2f5c] text-white text-sm font-semibold px-3 py-2 rounded-lg transition">
              <Download size={13} /> Excel
            </button>
            <button onClick={exportPDF}
              className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold px-3 py-2 rounded-lg transition">
              <FileText size={13} /> PDF
            </button>
          </div>
        )}
      </div>

      {/* ── Company Selector ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
        <label className="block text-xs font-semibold text-gray-600 mb-2">Select Company</label>
        <Select
          showSearch
          placeholder="Choose a company…"
          value={selectedId || undefined}
          onChange={v => { setSelectedId(v || null); setData([]) }}
          optionFilterProp="label"
          size="large"
          style={{ width: '100%', maxWidth: 420 }}
        >
          {companies.map(c => (
            <Option key={c._id || c.id} value={c._id || c.id} label={cName(c)}>
              <div className="flex items-center gap-2">
                {c.logo ? (
                  <img src={c.logo} alt="" className="w-5 h-5 rounded object-contain border border-gray-100 flex-shrink-0"
                    onError={e => e.target.style.display = 'none'} />
                ) : (
                  <div className="w-5 h-5 rounded bg-[#0c3b73]/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-[9px] font-bold text-[#0c3b73]">{cName(c).slice(0, 2).toUpperCase()}</span>
                  </div>
                )}
                <span className="text-sm">{cName(c)}</span>
                {c.subdomain && <span className="text-xs text-gray-400 ml-auto">{c.subdomain}</span>}
              </div>
            </Option>
          ))}
        </Select>
      </div>

      {/* ── Company Info + KPIs ── */}
      {selectedId && !loading && data.length > 0 && (
        <>
          {/* Company info strip */}
          {selectedCompany && (
            <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4 flex items-center gap-4">
              {selectedCompany.logo ? (
                <img src={selectedCompany.logo} alt=""
                  className="w-12 h-12 rounded-xl object-contain border border-gray-100" />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-[#0c3b73]/10 border border-[#0c3b73]/20 flex items-center justify-center">
                  <span className="text-sm font-bold text-[#0c3b73]">{cName(selectedCompany).slice(0, 2).toUpperCase()}</span>
                </div>
              )}
              <div>
                <h2 className="text-base font-bold text-gray-800">{cName(selectedCompany)}</h2>
                <p className="text-xs text-gray-400">
                  {selectedCompany.subdomain && `${selectedCompany.subdomain} · `}
                  {data.length} subscription record{data.length > 1 ? 's' : ''} · {paidCount} paid
                </p>
              </div>
              <div className="ml-auto">
                <span className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                  selectedCompany.is_active ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-gray-100 text-gray-500 border border-gray-200'
                }`}>
                  {selectedCompany.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          )}

          {/* KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            <KPI label="Total Billed"  value={fmt(totalAmt)}  Icon={IndianRupee} iconBg="bg-violet-50" iconColor="text-violet-600" borderColor="border-l-violet-500" />
            <KPI label="Collected"     value={fmt(paidAmt)}   Icon={CheckCircle} iconBg="bg-green-50"  iconColor="text-green-600"  borderColor="border-l-green-500"  />
            <KPI label="Outstanding"   value={fmt(pendAmt)}   Icon={Clock}       iconBg="bg-amber-50"  iconColor="text-amber-600"  borderColor="border-l-amber-500"  />
            <KPI label="Active Plan"   value={activePlan}     Icon={CreditCard}  iconBg="bg-blue-50"   iconColor="text-blue-600"   borderColor="border-l-blue-500"   />
          </div>
        </>
      )}

      {/* ── Table ── */}
      {selectedId ? (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <Table
            dataSource={data}
            columns={columns}
            rowKey="_id"
            loading={loading}
            pagination={{
              pageSize: 10,
              showTotal: (t) => `Total ${t} records`,
              showSizeChanger: true,
              pageSizeOptions: ['10', '20', '50'],
            }}
            scroll={{ x: 1100 }}
            size="middle"
            rowClassName={(r) => {
              if (r.paidStatus === 'PAID') return 'bg-green-50/20'
              if (['OVERDUE', 'UNPAID'].includes(r.paidStatus)) return 'bg-rose-50/30'
              return ''
            }}
            locale={{ emptyText: (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No billing records for this company" />
            )}}
          />
        </div>
      ) : (
        <div className="bg-white rounded-xl border-2 border-dashed border-gray-200 p-16 flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-2xl bg-gray-50 border border-gray-200 flex items-center justify-center">
            <Building2 size={28} className="text-gray-300" />
          </div>
          <p className="text-sm font-medium text-gray-400">Select a company above to view billing history</p>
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
