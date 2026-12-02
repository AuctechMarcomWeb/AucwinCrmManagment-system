import React, { useState, useEffect, useCallback } from 'react'
import {
  PieChart, Users, Zap, CreditCard, AlertTriangle,
  Download, RefreshCw, TrendingUp, Clock, XCircle,
  CheckCircle, Filter, Building2,
} from 'lucide-react'
import { Table, Empty, Select, Tag } from 'antd'
import toast from 'react-hot-toast'
import dayjs from 'dayjs'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import { getRequest } from '../../../Helpers'

const { Option } = Select

/* ─── Helpers ─── */
const tenantName = (row) => row?.tenantDetails?.name || row?.tenantDetails?.schoolName || '—'
const daysLeft   = (endDate) => endDate ? dayjs(endDate).diff(dayjs(), 'day') : null

/* ─── Status maps ─── */
const SUB_STATUS = {
  ACTIVE:    { label: 'Active',    color: 'success'  },
  TRIAL:     { label: 'Trial',     color: 'processing'},
  EXPIRED:   { label: 'Expired',   color: 'default'  },
  CANCELLED: { label: 'Cancelled', color: 'error'    },
  PENDING:   { label: 'Pending',   color: 'warning'  },
}
const PAY_STATUS = {
  PAID:    { label: 'Paid',    color: 'success' },
  UNPAID:  { label: 'Unpaid',  color: 'error'   },
  PENDING: { label: 'Pending', color: 'warning' },
  OVERDUE: { label: 'Overdue', color: 'error'   },
}

/* ─── KPI Tile ─── */
const Tile = ({ label, value, Icon, iconBg, iconColor, border, active, onClick }) => (
  <div
    onClick={onClick}
    className={`bg-white rounded-xl border-2 p-4 cursor-pointer transition-all hover:shadow-md ${
      active ? border + ' shadow-md' : 'border-gray-200'
    }`}
  >
    <div className="flex items-center justify-between mb-3">
      <div className={`w-9 h-9 rounded-lg ${iconBg} flex items-center justify-center`}>
        <Icon size={16} className={iconColor} />
      </div>
      {active && <div className={`w-2 h-2 rounded-full ${iconBg.replace('bg-', 'bg-').replace('-50','-500')}`} />}
    </div>
    <p className="text-xs text-gray-500 font-medium mb-1">{label}</p>
    <p className="text-2xl font-bold text-gray-800">{value}</p>
  </div>
)

/* ══════════════ MAIN ══════════════ */
export default function PlanDistributionReport() {
  const [data,       setData]       = useState([])
  const [loading,    setLoading]    = useState(false)

  /* Filters */
  const [filterStatus,  setFilterStatus]  = useState(null)   // ACTIVE|TRIAL|EXPIRED|CANCELLED|PENDING
  const [filterPayment, setFilterPayment] = useState(null)   // PAID|UNPAID|PENDING|OVERDUE
  const [filterCycle,   setFilterCycle]   = useState(null)   // Monthly|Yearly
  const [filterExpiry,  setFilterExpiry]  = useState(null)   // 'soon'|'expired'|'valid'

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res  = await getRequest('subscription?isPagination=false')
      const d    = res?.data?.data
      const list = d?.subscriptions || (Array.isArray(d) ? d : [])
      setData(list)
    } catch {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  /* ── Counts ── */
  const countOf      = (st) => data.filter(r => r.status === st).length
  const expiringSoon = data.filter(r => {
    const dl = daysLeft(r.currentPlan?.endDate)
    return dl !== null && dl >= 0 && dl <= 30 && r.status === 'ACTIVE'
  })

  /* ── Filter logic ── */
  const filtered = data.filter(r => {
    if (filterStatus  && r.status    !== filterStatus)                      return false
    if (filterPayment && r.paidStatus !== filterPayment)                    return false
    if (filterCycle   && r.currentPlan?.billingCycle !== filterCycle)       return false
    if (filterExpiry === 'soon') {
      const dl = daysLeft(r.currentPlan?.endDate)
      if (!(dl !== null && dl >= 0 && dl <= 30 && r.status === 'ACTIVE'))  return false
    }
    if (filterExpiry === 'expired') {
      const dl = daysLeft(r.currentPlan?.endDate)
      if (!(dl !== null && dl < 0))                                        return false
    }
    if (filterExpiry === 'valid') {
      const dl = daysLeft(r.currentPlan?.endDate)
      if (!(dl !== null && dl > 30))                                       return false
    }
    return true
  })

  const hasFilter = filterStatus || filterPayment || filterCycle || filterExpiry
  const clearFilters = () => {
    setFilterStatus(null); setFilterPayment(null)
    setFilterCycle(null);  setFilterExpiry(null)
  }

  /* ── Export ── */
  const exportExcel = () => {
    if (!filtered.length) return toast.error('No data to export')
    const rows = filtered.map((r, i) => {
      const dl = daysLeft(r.currentPlan?.endDate)
      return {
        'Sr.':            i + 1,
        'Company':        tenantName(r),
        'Subdomain':      r.tenantDetails?.subdomain || '',
        'Plan Name':      r.currentPlan?.name || '',
        'Billing Cycle':  r.currentPlan?.billingCycle || '',
        'Status':         r.status || '',
        'Valid Till':     r.currentPlan?.endDate ? dayjs(r.currentPlan.endDate).format('DD MMM YYYY') : '',
        'Days Left':      dl ?? '',
        'Payment Status': r.paidStatus || '',
        'Amount (₹)':     r.totalAmount || 0,
      }
    })
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Plan Distribution')
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    saveAs(new Blob([buf], { type: 'application/octet-stream' }),
      `plan-distribution-${dayjs().format('YYYY-MM-DD')}.xlsx`)
    toast.success('Exported successfully')
  }

  /* ── Columns ── */
  const columns = [
    {
      title: 'Sr.',
      width: 56,
      align: 'center',
      render: (_, __, i) => (
        <span className="text-xs text-gray-400 font-medium">{i + 1}</span>
      ),
    },
    {
      title: 'Company',
      render: (_, r) => (
        <div className="flex items-center gap-2.5">
          {r.tenantDetails?.logo ? (
            <img src={r.tenantDetails.logo} alt=""
              className="w-8 h-8 rounded-lg object-contain border border-gray-100 flex-shrink-0"
              onError={e => e.target.style.display = 'none'} />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center flex-shrink-0">
              <span className="text-[10px] font-bold text-blue-600">
                {tenantName(r).slice(0, 2).toUpperCase()}
              </span>
            </div>
          )}
          <div>
            <p className="font-semibold text-gray-800 text-sm leading-tight">{tenantName(r)}</p>
            {r.tenantDetails?.subdomain && (
              <p className="text-xs text-gray-400 mt-0.5">{r.tenantDetails.subdomain}</p>
            )}
          </div>
        </div>
      ),
    },
    {
      title: 'Plan',
      render: (_, r) => r.currentPlan?.name
        ? <span className="text-sm font-medium text-gray-700">{r.currentPlan.name}</span>
        : <span className="text-xs text-gray-400">No plan</span>,
    },
    {
      title: 'Billing Cycle',
      width: 120,
      align: 'center',
      render: (_, r) => r.currentPlan?.billingCycle ? (
        <Tag color={r.currentPlan.billingCycle === 'Yearly' ? 'green' : 'blue'} className="text-xs">
          {r.currentPlan.billingCycle}
        </Tag>
      ) : <span className="text-gray-400 text-xs">—</span>,
    },
    {
      title: 'Status',
      width: 110,
      align: 'center',
      render: (_, r) => {
        const cfg = SUB_STATUS[r.status] || { label: r.status || '—', color: 'default' }
        return <Tag color={cfg.color} className="text-xs font-semibold">{cfg.label}</Tag>
      },
    },
    {
      title: 'Valid Till',
      width: 170,
      render: (_, r) => {
        const dl      = daysLeft(r.currentPlan?.endDate)
        const dateStr = r.currentPlan?.endDate
          ? dayjs(r.currentPlan.endDate).format('DD MMM YYYY') : '—'
        if (dl === null) return <span className="text-gray-400 text-sm">—</span>
        const expired = dl < 0
        const warn    = dl >= 0 && dl <= 30
        return (
          <div>
            <p className={`text-sm font-semibold ${expired ? 'text-gray-400' : warn ? 'text-orange-600' : 'text-gray-700'}`}>
              {dateStr}
            </p>
            <p className={`text-xs mt-0.5 ${expired ? 'text-red-400 font-semibold' : warn ? 'text-orange-500 font-semibold' : 'text-gray-400'}`}>
              {expired
                ? `Expired ${Math.abs(dl)}d ago`
                : dl === 0
                ? '⚠ Expires today!'
                : `${dl} days left`}
            </p>
          </div>
        )
      },
      sorter: (a, b) => (daysLeft(a.currentPlan?.endDate) ?? 9999) - (daysLeft(b.currentPlan?.endDate) ?? 9999),
    },
    {
      title: 'Payment',
      width: 110,
      align: 'center',
      render: (_, r) => {
        const cfg = PAY_STATUS[r.paidStatus] || { label: r.paidStatus || '—', color: 'default' }
        return <Tag color={cfg.color} className="text-xs font-semibold">{cfg.label}</Tag>
      },
    },
    {
      title: 'Amount',
      width: 110,
      align: 'right',
      render: (_, r) => (
        <span className="text-sm font-bold text-gray-800">
          ₹{Number(r.totalAmount || 0).toLocaleString('en-IN')}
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
            <PieChart size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-800">Plan Distribution</h1>
            <p className="text-xs text-gray-400">Which companies are on which subscription plans</p>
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

      {/* ── Expiry Warning ── */}
      {!loading && expiringSoon.length > 0 && (
        <div className="bg-orange-50 border border-orange-200 rounded-xl p-3.5 mb-4 flex items-start gap-3">
          <AlertTriangle size={16} className="text-orange-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-orange-800">
              {expiringSoon.length} subscription{expiringSoon.length > 1 ? 's are' : ' is'} expiring within 30 days
            </p>
            <p className="text-xs text-orange-600 mt-0.5">
              {expiringSoon.slice(0, 4).map(r => tenantName(r)).join(', ')}
              {expiringSoon.length > 4 && ` +${expiringSoon.length - 4} more`}
            </p>
          </div>
        </div>
      )}

      {/* ── KPI Tiles ── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
        <Tile label="Total"         value={data.length}            Icon={Users}         iconBg="bg-blue-50"   iconColor="text-blue-600"   border="border-blue-500"   active={!filterStatus} onClick={() => { setFilterStatus(null); clearFilters() }} />
        <Tile label="Active"        value={countOf('ACTIVE')}      Icon={CheckCircle}   iconBg="bg-green-50"  iconColor="text-green-600"  border="border-green-500"  active={filterStatus === 'ACTIVE'}    onClick={() => setFilterStatus(filterStatus === 'ACTIVE' ? null : 'ACTIVE')} />
        <Tile label="Trial"         value={countOf('TRIAL')}       Icon={Zap}           iconBg="bg-cyan-50"   iconColor="text-cyan-600"   border="border-cyan-500"   active={filterStatus === 'TRIAL'}     onClick={() => setFilterStatus(filterStatus === 'TRIAL' ? null : 'TRIAL')} />
        <Tile label="Expired"       value={countOf('EXPIRED')}     Icon={XCircle}       iconBg="bg-gray-100"  iconColor="text-gray-500"   border="border-gray-400"   active={filterStatus === 'EXPIRED'}   onClick={() => setFilterStatus(filterStatus === 'EXPIRED' ? null : 'EXPIRED')} />
        <Tile label="Cancelled"     value={countOf('CANCELLED')}   Icon={XCircle}       iconBg="bg-red-50"    iconColor="text-red-500"    border="border-red-400"    active={filterStatus === 'CANCELLED'} onClick={() => setFilterStatus(filterStatus === 'CANCELLED' ? null : 'CANCELLED')} />
        <Tile label="Expiring Soon" value={expiringSoon.length}    Icon={AlertTriangle} iconBg="bg-orange-50" iconColor="text-orange-500" border="border-orange-400" active={filterExpiry === 'soon'}       onClick={() => setFilterExpiry(filterExpiry === 'soon' ? null : 'soon')} />
      </div>

      {/* ── Filters Bar ── */}
      <div className="bg-white rounded-xl border border-gray-200 p-3.5 mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-sm font-medium text-gray-500">
            <Filter size={14} /> Filters
          </div>

          <Select
            allowClear
            placeholder="Subscription Status"
            value={filterStatus}
            onChange={v => setFilterStatus(v || null)}
            size="middle"
            style={{ width: 180 }}
          >
            <Option value="ACTIVE">Active</Option>
            <Option value="TRIAL">Trial</Option>
            <Option value="EXPIRED">Expired</Option>
            <Option value="CANCELLED">Cancelled</Option>
            <Option value="PENDING">Pending</Option>
          </Select>

          <Select
            allowClear
            placeholder="Payment Status"
            value={filterPayment}
            onChange={v => setFilterPayment(v || null)}
            size="middle"
            style={{ width: 160 }}
          >
            <Option value="PAID">Paid</Option>
            <Option value="UNPAID">Unpaid</Option>
            <Option value="PENDING">Pending</Option>
            <Option value="OVERDUE">Overdue</Option>
          </Select>

          <Select
            allowClear
            placeholder="Billing Cycle"
            value={filterCycle}
            onChange={v => setFilterCycle(v || null)}
            size="middle"
            style={{ width: 150 }}
          >
            <Option value="Monthly">Monthly</Option>
            <Option value="Yearly">Yearly</Option>
          </Select>

          <Select
            allowClear
            placeholder="Validity"
            value={filterExpiry}
            onChange={v => setFilterExpiry(v || null)}
            size="middle"
            style={{ width: 160 }}
          >
            <Option value="soon">Expiring in 30 days</Option>
            <Option value="expired">Already Expired</Option>
            <Option value="valid">Valid (30+ days)</Option>
          </Select>

          {hasFilter && (
            <button onClick={clearFilters}
              className="text-xs text-red-500 hover:text-red-700 font-medium flex items-center gap-1 border border-red-200 bg-red-50 px-2.5 py-1.5 rounded-lg">
              <XCircle size={12} /> Clear Filters
            </button>
          )}

          <span className="ml-auto text-xs text-gray-400 font-medium">
            Showing <span className="text-gray-700 font-bold">{filtered.length}</span> of {data.length} records
          </span>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <Table
          dataSource={filtered}
          columns={columns}
          rowKey="_id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showTotal: (t) => `Total ${t} subscriptions`,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
          }}
          scroll={{ x: 900 }}
          size="middle"
          rowClassName={(r) => {
            const dl = daysLeft(r.currentPlan?.endDate)
            if (dl !== null && dl >= 0 && dl <= 30 && r.status === 'ACTIVE') return 'bg-orange-50/40'
            if (r.status === 'EXPIRED') return 'opacity-70'
            return ''
          }}
          locale={{ emptyText: (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description={
                <span className="text-gray-400">
                  {hasFilter ? 'No records match the selected filters' : 'No subscriptions found'}
                </span>
              }
            />
          )}}
        />
      </div>
    </div>
  )
}
