import React, { useState, useEffect } from 'react'
import {
  Loader2, CreditCard, Building2,
  CalendarDays, Hash, CheckCircle, Clock, XCircle,
  AlertCircle, Shield,
} from 'lucide-react'
import { Modal, Select as AntSelect } from 'antd'
import toast from 'react-hot-toast'
import { getRequest, postRequest } from '../../../Helpers'

/* ─── colour tokens ─────────────────────────────── */
const C = {
  brand:       '#0c3b73',
  brandLight:  '#e8f0fb',
  brandMid:    '#c8d9f5',
  textDark:    '#111827',
  textMid:     '#374151',
  textSoft:    '#6b7280',
  textMuted:   '#9ca3af',
  border:      '#e5e7eb',
  borderHover: '#d1d5db',
  bg:          '#ffffff',
  bgSoft:      '#f9fafb',
  bgMuted:     '#f3f4f6',
  red:         '#ef4444',
  redBg:       '#fef2f2',
  green:       '#16a34a',
  greenBg:     '#f0fdf4',
  amber:       '#d97706',
  amberBg:     '#fffbeb',
}

const FONT = "'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif"
const F    = { fontFamily: FONT, fontSize: 13, color: C.textDark }

/* ─── atoms ──────────────────────────────────────── */
const Label = ({ children, required }) => (
  <label style={{ display:'block', fontSize:11, fontWeight:700, textTransform:'uppercase',
    letterSpacing:'0.06em', color: C.textMid, marginBottom:6, fontFamily: FONT }}>
    {children}
    {required && <span style={{ color: C.red, marginLeft:2 }}>*</span>}
  </label>
)

const ErrMsg = ({ msg }) => msg ? (
  <div style={{ display:'flex', alignItems:'center', gap:4, marginTop:4,
    fontSize:11, color: C.red, fontFamily: FONT }}>
    <AlertCircle size={10} />{msg}
  </div>
) : null

const inputStyle = (err) => ({
  width:'100%', height:38, padding:'0 12px', fontSize:13,
  border:`1.5px solid ${err ? C.red : C.border}`,
  borderRadius:8, background: err ? C.redBg : C.bg,
  outline:'none', transition:'border-color .15s',
  color: C.textDark, boxSizing:'border-box', fontFamily: FONT,
})

/* ─── company dropdown ───────────────────────────── */
const SchoolSelect = ({ value, onChange, options, loading, error }) => (
  <AntSelect
    showSearch
    value={value || undefined}
    onChange={onChange}
    loading={loading}
    placeholder="Select a company"
    filterOption={(input, option) =>
      (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
    }
    status={error ? 'error' : ''}
    style={{ width: '100%', height: 38 }}
    options={options.map(o => ({ value: o.value, label: o.label }))}
    notFoundContent={loading ? 'Loading…' : 'No companies found'}
  />
)

/* ─── plan card ──────────────────────────────────── */
const PlanCard = ({ plan, selected, onSelect }) => {
  const [hovered, setHovered] = useState(false)
  return (
    <div onClick={() => onSelect(plan._id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ borderRadius:12, cursor:'pointer', userSelect:'none',
        border:`2px solid ${selected ? C.brand : hovered ? C.borderHover : C.border}`,
        background: selected ? C.brandLight : C.bg,
        padding:14, transition:'border-color .15s, box-shadow .15s',
        boxShadow: selected ? '0 2px 12px rgba(12,59,115,.12)' : hovered ? '0 1px 6px rgba(0,0,0,.06)' : 'none' }}>
      <div style={{ display:'flex', alignItems:'flex-start', gap:12 }}>
        {/* icon */}
        <div style={{ width:40, height:40, borderRadius:10, flexShrink:0,
          display:'flex', alignItems:'center', justifyContent:'center',
          background: selected ? C.brand : C.bgMuted, transition:'background .15s' }}>
          <CreditCard size={17} color={selected ? '#fff' : C.textSoft} />
        </div>
        {/* text */}
        <div style={{ flex:1, minWidth:0 }}>
          <div style={{ display:'flex', alignItems:'center', gap:6, flexWrap:'wrap', marginBottom:2 }}>
            <span style={{ fontSize:14, fontWeight:700, color: C.textDark }}>{plan.name}</span>
            <span style={{ fontSize:9, fontWeight:700, padding:'2px 6px', borderRadius:20,
              textTransform:'uppercase', letterSpacing:'.05em',
              background:'#dbeafe', color:'#1d4ed8' }}>{plan.billingCycle}</span>
            {plan.isPopular && (
              <span style={{ fontSize:9, fontWeight:700, padding:'2px 6px', borderRadius:20,
                background:'#fef3c7', color:'#b45309' }}>Popular</span>
            )}
          </div>
          {plan.description && (
            <p style={{ fontSize:11, color: C.textSoft, margin:'0 0 8px',
              overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{plan.description}</p>
          )}
          <div style={{ display:'flex', alignItems:'baseline', gap:2 }}>
            <span style={{ fontSize:11, color: C.textSoft }}>₹</span>
            <span style={{ fontSize:16, fontWeight:800,
              color: selected ? C.brand : C.textDark }}>{plan.price?.toLocaleString('en-IN')}</span>
            <span style={{ fontSize:10, color: C.textSoft, marginLeft:2 }}>
              /{plan.billingCycle === 'Yearly' ? 'yr' : 'mo'}
            </span>
          </div>
          {plan.features?.length > 0 && (
            <div style={{ display:'flex', flexWrap:'wrap', gap:4, marginTop:8 }}>
              {plan.features.slice(0, 3).map((f, i) => (
                <span key={i} style={{ fontSize:10, background: C.bgMuted,
                  color: C.textSoft, padding:'2px 7px', borderRadius:5 }}>{f}</span>
              ))}
              {plan.features.length > 3 && (
                <span style={{ fontSize:10, color: C.textMuted }}>+{plan.features.length - 3}</span>
              )}
            </div>
          )}
        </div>
        {/* radio */}
        <div style={{ width:18, height:18, borderRadius:'50%', flexShrink:0, marginTop:2,
          border:`2px solid ${selected ? C.brand : C.borderHover}`,
          background: selected ? C.brand : 'transparent',
          display:'flex', alignItems:'center', justifyContent:'center',
          transition:'all .15s' }}>
          {selected && <div style={{ width:7, height:7, borderRadius:'50%', background:'#fff' }} />}
        </div>
      </div>
    </div>
  )
}

/* ─── payment status picker ──────────────────────── */
const PAY_OPTS = [
  { v:'PAID',    label:'Paid',    Icon:CheckCircle, color:C.green,   bg:C.greenBg,  border:'#86efac' },
  { v:'PENDING', label:'Pending', Icon:Clock,       color:C.amber,   bg:C.amberBg,  border:'#fcd34d' },
  { v:'UNPAID',  label:'Unpaid',  Icon:XCircle,     color:'#dc2626', bg:C.redBg,    border:'#fca5a5' },
]
const PayPicker = ({ value, onChange }) => (
  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:8 }}>
    {PAY_OPTS.map(({ v, label, Icon, color, bg, border }) => {
      const active = value === v
      return (
        <button key={v} type="button" onClick={() => onChange(v)}
          style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:5,
            padding:'10px 0', borderRadius:10, cursor:'pointer',
            border:`2px solid ${active ? border : C.border}`,
            background: active ? bg : C.bg,
            color: active ? color : C.textMuted,
            fontSize:12, fontWeight:600, transition:'all .15s' }}>
          <Icon size={15} />
          {label}
        </button>
      )
    })}
  </div>
)

/* ─── summary sidebar ────────────────────────────── */
const SummaryPanel = ({ school, plan, billingMonth, paidStatus }) => {
  if (!school || !plan) return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center',
      justifyContent:'center', height:'100%', padding:'40px 20px', textAlign:'center', gap:12 }}>
      <div style={{ width:48, height:48, borderRadius:14, background: C.bgMuted,
        display:'flex', alignItems:'center', justifyContent:'center' }}>
        <Shield size={22} color={C.borderHover} />
      </div>
      <p style={{ fontSize:13, fontWeight:600, color: C.textSoft, margin:0 }}>Summary will appear here</p>
      <p style={{ fontSize:11, color: C.textMuted, margin:0 }}>Select a company and plan to continue</p>
    </div>
  )

  const payColor  = { PAID: C.green, PENDING: C.amber, UNPAID: '#dc2626' }[paidStatus] || C.textMid
  const planLimit = plan.studentLimit || 0

  const rows = [
    ['Plan',          plan.name],
    ['Billing Cycle', plan.billingCycle],
    ['User Limit',    planLimit > 0 ? planLimit.toLocaleString('en-IN') : 'Unlimited'],
    ['Billing Month', billingMonth || '—'],
    ['Payment',       paidStatus],
  ]

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100%' }}>
      {/* company strip */}
      <div style={{ padding:'14px 16px', borderBottom:`1px solid ${C.border}` }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:34, height:34, borderRadius:9, background: C.brandLight,
            border:`1px solid ${C.brandMid}`, display:'flex', alignItems:'center',
            justifyContent:'center', flexShrink:0, overflow:'hidden' }}>
            {school.logo
              ? <img src={school.logo} alt=""
                  onError={e => { e.currentTarget.style.display='none'; e.currentTarget.nextSibling.style.display='flex' }}
                  style={{ width:'100%', height:'100%', objectFit:'contain', padding:3 }} />
              : null}
            <span style={{ fontSize:10, fontWeight:800, color: C.brand,
              display: school.logo ? 'none' : 'flex',
              width:'100%', height:'100%', alignItems:'center', justifyContent:'center' }}>
              {(school.name || school.schoolName)?.slice(0,2).toUpperCase()}
            </span>
          </div>
          <div style={{ minWidth:0 }}>
            <p style={{ margin:0, fontSize:13, fontWeight:700, color: C.textDark,
              overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
              {school.name || school.schoolName}
            </p>
            <p style={{ margin:0, fontSize:10, color: C.textMuted }}>{school.subdomain}.app</p>
          </div>
        </div>
      </div>

      {/* amount hero */}
      <div style={{ padding:'20px 16px', textAlign:'center',
        borderBottom:`1px solid ${C.border}`, background: C.bgSoft }}>
        <p style={{ margin:'0 0 4px', fontSize:10, fontWeight:700, textTransform:'uppercase',
          letterSpacing:'.08em', color: C.textMuted }}>Total Amount</p>
        <p style={{ margin:0, fontSize:28, fontWeight:900, color: C.brand, lineHeight:1 }}>
          ₹{plan.price?.toLocaleString('en-IN')}
        </p>
        <p style={{ margin:'4px 0 0', fontSize:11, color: C.textSoft }}>
          per {plan.billingCycle === 'Yearly' ? 'year' : 'month'}
        </p>
      </div>

      {/* rows */}
      <div style={{ flex:1, overflowY:'auto', padding:'8px 16px' }}>
        {rows.map(([label, val]) => (
          <div key={label} style={{ display:'flex', justifyContent:'space-between',
            alignItems:'center', padding:'7px 0', borderBottom:`1px solid ${C.bgMuted}` }}>
            <span style={{ fontSize:11, color: C.textMuted }}>{label}</span>
            <span style={{ fontSize:12, fontWeight:600,
              color: label === 'Payment' ? payColor : C.textDark,
              maxWidth:110, textAlign:'right', overflow:'hidden',
              textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{val}</span>
          </div>
        ))}
      </div>

      {/* bottom chip */}
      <div style={{ padding:'12px 16px' }}>
        <div style={{ padding:'8px 0', borderRadius:10, textAlign:'center',
          fontSize:11, fontWeight:700, background: C.brandLight, color: C.brand }}>
          Plan Assignment
        </div>
      </div>
    </div>
  )
}

/* ─── main modal ─────────────────────────────────── */
const SubscriptionModal = ({ open, onClose, refresh, preSelectedSchoolId = null, preSelectedCompany = null }) => {
  const [schools,       setSchools]  = useState([])
  const [plans,         setPlans]    = useState([])
  const [loadingSchools,setLS]       = useState(false)
  const [loadingPlans,  setLP]       = useState(false)
  const [loadingInfo,   setLI]       = useState(false)
  const [submitting,    setSub]      = useState(false)

  const [selSchool,  setSelSchool]  = useState(preSelectedSchoolId || '')
  const [selPlan,    setSelPlan]    = useState('')
  const [paidStatus, setPaid]       = useState('PENDING')
  const [dueDate,    setDue]        = useState('')
  const [billMonth,  setMonth]      = useState('')
  const [payRef,     setRef]        = useState('')
  const [errors,     setErrors]     = useState({})

  /* fetch software info → load software-filtered plans */
  useEffect(() => {
    if (!selSchool) return
    setLI(true)
    getRequest(`platform/companies/${selSchool}`)
      .then(r => {
        const sw = r?.data?.data?.software || preSelectedCompany?.software || null
        setLP(true)
        const planUrl = sw ? `subscriptionPlan?software=${sw}&planType=Plan` : 'subscriptionPlan?planType=Plan'
        getRequest(planUrl)
          .then(r2 => setPlans(r2?.data?.data?.plans || []))
          .catch(() => toast.error('Failed to load plans'))
          .finally(() => setLP(false))
      })
      .catch(() => {})
      .finally(() => setLI(false))
  }, [selSchool])

  /* on open — reset + load companies + load plans */
  useEffect(() => {
    if (!open) return
    setSelSchool(preSelectedSchoolId || '')
    setSelPlan(''); setPaid('PENDING'); setDue(''); setMonth(''); setRef(''); setErrors({})

    setLS(true)
    getRequest('platform/companies?isPagination=false')
      .then(r => {
        const payload = r?.data?.data ?? r?.data
        const list = Array.isArray(payload)
          ? payload
          : (payload?.list || payload?.companies || payload?.tenants || [])
        setSchools(list)
      })
      .catch(() => toast.error('Failed to load companies'))
      .finally(() => setLS(false))

    setLP(true)
    const sw = preSelectedCompany?.software || null
    const planUrl = sw ? `subscriptionPlan?software=${sw}&planType=Plan` : 'subscriptionPlan?planType=Plan'
    getRequest(planUrl)
      .then(r => setPlans(r?.data?.data?.plans || []))
      .catch(() => toast.error('Failed to load plans'))
      .finally(() => setLP(false))
  }, [open, preSelectedSchoolId])

  const validate = () => {
    const e = {}
    if (!selSchool)  e.school       = 'Select a company'
    if (!selPlan)    e.plan         = 'Select a plan'
    if (!billMonth)  e.billingMonth = 'Select billing month'
    return e
  }

  const handleSubmit = async () => {
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); toast.error('Please fill required fields'); return }
    setSub(true)
    try {
      await postRequest({
        url: 'subscription/admin-assign',
        cred: {
          tenantId: selSchool, planId: selPlan,
          paidStatus, billingMonth: billMonth,
          ...(dueDate  ? { dueDate }              : {}),
          ...(payRef   ? { paymentRef: payRef }    : {}),
        },
      })
      toast.success('Subscription assigned successfully')
      refresh?.(); onClose()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to assign subscription')
    } finally { setSub(false) }
  }

  const schoolOpts = schools.map(s => ({
    value: s._id || s.id,
    label: s.name || s.schoolName || s.subdomain,
    sub:   s.subdomain,
    logo:  s.logo || null,
  }))
  const planData   = plans.find(p => String(p._id) === String(selPlan))
  const allSchools = schools.length > 0 ? schools : (preSelectedCompany ? [preSelectedCompany] : [])
  const schoolData = allSchools.find(s => String(s._id || s.id) === String(selSchool))
                  || (preSelectedCompany && String(preSelectedCompany._id || preSelectedCompany.id) === String(selSchool)
                      ? preSelectedCompany : null)

  const inp = (err, pl = 12) => ({ ...inputStyle(err), paddingLeft: pl })

  return (
    <Modal open={open} onCancel={onClose} footer={null} width={860} destroyOnClose
      styles={{
        body:    { padding:0, fontFamily: FONT, fontSize:13 },
        header:  { padding:'16px 20px 14px', borderBottom:`1px solid ${C.border}`, fontFamily: FONT },
        content: { fontFamily: FONT, fontSize:13 },
      }}
      title={
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ width:36, height:36, borderRadius:10, background: C.brand,
            display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <CreditCard size={17} color="#fff" />
          </div>
          <div>
            <p style={{ margin:0, fontSize:15, fontWeight:700, color: C.textDark, fontFamily: FONT }}>
              Assign Subscription
            </p>
            <p style={{ margin:0, fontSize:12, color: C.textMuted, fontWeight:400, fontFamily: FONT }}>
              Configure and assign a plan to a company
            </p>
          </div>
        </div>
      }>

      <div style={{ display:'flex', minHeight:480, ...F }}>

        {/* ── LEFT FORM ── */}
        <div style={{ flex:1, overflowY:'auto', padding:'20px 24px', maxHeight:'76vh' }}>

          {/* COMPANY */}
          <div style={{ marginBottom:22 }}>
            <Label required>Company</Label>
            <SchoolSelect
              value={selSchool}
              loading={loadingSchools}
              error={errors.school}
              options={schoolOpts}
              onChange={v => { setSelSchool(v); setSelPlan(''); setErrors(p => ({ ...p, school: undefined })) }}
            />
            <ErrMsg msg={errors.school} />

            {schoolData && (
              <div style={{ marginTop:10, display:'flex', alignItems:'center', gap:10,
                padding:'10px 12px', background: C.bgSoft, borderRadius:10, border:`1px solid ${C.border}` }}>
                <div style={{ width:34, height:34, borderRadius:8, background: C.brandLight,
                  border:`1px solid ${C.brandMid}`, display:'flex', alignItems:'center',
                  justifyContent:'center', flexShrink:0, overflow:'hidden' }}>
                  {schoolData.logo
                    ? <img src={schoolData.logo} alt=""
                        onError={e => { e.currentTarget.style.display='none'; e.currentTarget.nextSibling.style.display='flex' }}
                        style={{ width:'100%', height:'100%', objectFit:'contain', padding:3 }} />
                    : null}
                  <span style={{ fontSize:10, fontWeight:800, color: C.brand,
                    display: schoolData.logo ? 'none' : 'flex',
                    width:'100%', height:'100%', alignItems:'center', justifyContent:'center' }}>
                    {(schoolData.name || schoolData.schoolName || schoolData.subdomain)?.slice(0,2).toUpperCase()}
                  </span>
                </div>
                <div style={{ flex:1, minWidth:0 }}>
                  <p style={{ margin:0, fontSize:13, fontWeight:700, color: C.textDark,
                    overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                    {schoolData.name || schoolData.schoolName}
                  </p>
                  <p style={{ margin:0, fontSize:10, color: C.textMuted }}>
                    {schoolData.subdomain}.app &nbsp;
                    <span style={{ padding:'1px 6px', borderRadius:10, fontSize:9, fontWeight:700,
                      background: (schoolData.isActive ?? schoolData.is_active) ? C.greenBg : C.redBg,
                      color:      (schoolData.isActive ?? schoolData.is_active) ? C.green   : C.red }}>
                      {(schoolData.isActive ?? schoolData.is_active) ? 'Active' : 'Inactive'}
                    </span>
                  </p>
                </div>
                {loadingInfo && (
                  <Loader2 size={14} color={C.textMuted} style={{ animation:'spin 1s linear infinite' }} />
                )}
              </div>
            )}
          </div>

          {/* PLAN */}
          <div style={{ marginBottom:22 }}>
            <Label required>Plan</Label>
            {loadingPlans
              ? <div style={{ display:'flex', alignItems:'center', justifyContent:'center',
                  gap:8, padding:'32px 0', color: C.textMuted, fontSize:13 }}>
                  <Loader2 size={15} style={{ animation:'spin 1s linear infinite' }} /> Loading plans…
                </div>
              : plans.length === 0
              ? <div style={{ padding:'28px 0', textAlign:'center', fontSize:13, color: C.textMuted,
                  border:`2px dashed ${C.border}`, borderRadius:10 }}>
                  No plans found
                </div>
              : <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                  {plans.map(p => (
                    <PlanCard key={p._id} plan={p} selected={selPlan === p._id}
                      onSelect={id => { setSelPlan(id); setErrors(e => ({ ...e, plan: undefined })) }} />
                  ))}
                </div>
            }
            <ErrMsg msg={errors.plan} />
          </div>

          {/* BILLING DETAILS */}
          <div>
            <Label>Billing Details</Label>
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>

              {/* month + due */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                <div>
                  <Label required>Billing Month</Label>
                  <div style={{ position:'relative' }}>
                    <span style={{ position:'absolute', left:10, top:'50%',
                      transform:'translateY(-50%)', pointerEvents:'none', display:'flex' }}>
                      <CalendarDays size={12} color={C.textMuted} />
                    </span>
                    <input type="month" value={billMonth}
                      onChange={e => { setMonth(e.target.value); setErrors(p => ({ ...p, billingMonth: undefined })) }}
                      style={{ ...inputStyle(errors.billingMonth), paddingLeft:30 }} />
                  </div>
                  <ErrMsg msg={errors.billingMonth} />
                </div>
                <div>
                  <Label>Due Date</Label>
                  <div style={{ position:'relative' }}>
                    <span style={{ position:'absolute', left:10, top:'50%',
                      transform:'translateY(-50%)', pointerEvents:'none', display:'flex' }}>
                      <CalendarDays size={12} color={C.textMuted} />
                    </span>
                    <input type="date" value={dueDate} onChange={e => setDue(e.target.value)}
                      style={{ ...inputStyle(false), paddingLeft:30 }} />
                  </div>
                </div>
              </div>

              {/* payment status */}
              <div>
                <Label>Payment Status</Label>
                <PayPicker value={paidStatus} onChange={setPaid} />
              </div>

              {/* payment ref */}
              {paidStatus === 'PAID' && (
                <div>
                  <Label>Payment Reference</Label>
                  <div style={{ position:'relative' }}>
                    <span style={{ position:'absolute', left:10, top:'50%',
                      transform:'translateY(-50%)', pointerEvents:'none', display:'flex' }}>
                      <Hash size={12} color={C.textMuted} />
                    </span>
                    <input type="text" value={payRef} placeholder="e.g. NEFT12345678"
                      onChange={e => setRef(e.target.value)}
                      style={{ ...inputStyle(false), paddingLeft:30 }} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── RIGHT SUMMARY ── */}
        <div style={{ width:220, flexShrink:0, borderLeft:`1px solid ${C.border}`,
          background: C.bgSoft, overflowY:'auto', maxHeight:'76vh' }}>
          <SummaryPanel
            school={schoolData} plan={planData}
            billingMonth={billMonth} paidStatus={paidStatus}
          />
        </div>
      </div>

      {/* ── FOOTER ── */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'12px 24px', borderTop:`1px solid ${C.border}`, background: C.bg, fontFamily: FONT }}>
        <div style={{ display:'flex', alignItems:'center', gap:6, fontSize:12, color: C.textMuted }}>
          {schoolData && (
            <><Building2 size={11} color={C.textMuted} />
            <span style={{ fontWeight:600, color: C.textSoft }}>{schoolData.name || schoolData.schoolName}</span></>
          )}
          {planData && (
            <><span style={{ color: C.border, margin:'0 2px' }}>·</span>
            <CreditCard size={11} color={C.textMuted} />
            <span>{planData.name}</span></>
          )}
        </div>
        <div style={{ display:'flex', gap:10 }}>
          <button onClick={onClose}
            style={{ padding:'8px 20px', fontSize:13, fontWeight:600, borderRadius:8,
              border:`1.5px solid ${C.border}`, background: C.bg,
              color: C.textMid, cursor:'pointer', fontFamily: FONT }}>
            Cancel
          </button>
          <button onClick={handleSubmit}
            disabled={submitting || loadingSchools || loadingPlans}
            style={{ padding:'8px 22px', fontSize:13, fontWeight:700, borderRadius:8,
              border:'none', background: C.brand, color:'#fff', cursor:'pointer',
              display:'flex', alignItems:'center', gap:6,
              opacity: (submitting || loadingSchools || loadingPlans) ? .55 : 1,
              boxShadow:'0 2px 8px rgba(12,59,115,.25)', fontFamily: FONT }}>
            {submitting
              ? <><Loader2 size={13} style={{ animation:'spin 1s linear infinite' }} />Assigning…</>
              : <><CreditCard size={13} />Assign Subscription</>}
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default SubscriptionModal
