import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Building2, Mail, Phone, Globe, Database,
  Calendar, Layers, Eye, EyeOff, Copy, Check,
  Users, ShieldCheck, MapPin, BadgeCheck,
} from 'lucide-react'
import { Tag, Skeleton } from 'antd'
import toast from 'react-hot-toast'
import { getRequest } from '../../../Helpers'

const SOFTWARE_COLOR = { crm: 'blue', hr: 'green' }
const SOFTWARE_LABEL = { crm: 'CRM', hr: 'HR' }

/* ── Stat Card ── */
function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-all duration-300 group">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-600">{title}</p>
          <h2 className="text-2xl font-semibold text-slate-800 mt-1">{value ?? '—'}</h2>
        </div>
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm transition-transform duration-300 group-hover:scale-105"
          style={{ background: color }}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
    </div>
  )
}

/* ── Info Row ── */
function InfoRow({ icon: Icon, label, value, mono }) {
  return (
    <div className="flex items-start gap-3 py-2 border-b border-slate-100 last:border-0">
      <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon className="w-4 h-4 text-slate-500" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-slate-400">{label}</p>
        <p className={`text-sm font-medium text-slate-800 mt-0.5 break-words ${mono ? 'font-mono' : ''}`}>
          {value || '—'}
        </p>
      </div>
    </div>
  )
}

/* ── Credentials Card ── */
function CredentialsCard({ credentials }) {
  const [showPass, setShowPass] = useState(false)
  const [copied, setCopied] = useState(null)

  if (!credentials) return null

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text)
    setCopied(key)
    setTimeout(() => setCopied(null), 1500)
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#7C3AED' }}>
          <ShieldCheck className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-slate-800">Admin Credentials</h2>
          <p className="text-xs text-slate-400">Workspace login information</p>
        </div>
      </div>

      {/* User ID */}
      <div className="flex items-center justify-between border border-slate-200 rounded-xl p-3 mb-3">
        <div>
          <p className="text-xs text-slate-400">User ID</p>
          <p className="text-sm font-medium text-slate-800 mt-0.5">{credentials.userId || credentials.username}</p>
        </div>
        <button
          onClick={() => copyText(credentials.userId || credentials.username, 'user')}
          className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition"
        >
          {copied === 'user' ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
        </button>
      </div>

      {/* Password */}
      <div className="flex items-center justify-between border border-slate-200 rounded-xl p-3">
        <div>
          <p className="text-xs text-slate-400">Password</p>
          <p className="text-sm font-medium text-slate-800 mt-0.5 tracking-widest">
            {showPass ? credentials.password : '••••••••'}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowPass(!showPass)}
            className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition"
          >
            {showPass ? <EyeOff className="w-4 h-4 text-slate-500" /> : <Eye className="w-4 h-4 text-slate-500" />}
          </button>
          <button
            onClick={() => copyText(credentials.password, 'pass')}
            className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition"
          >
            {copied === 'pass' ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Main ── */
const AppDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    setLoading(true)
    getRequest(`platform/companies/${id}`)
      .then((res) => {
        console.log('🔍 Full API Response:', res)
        console.log('🔍 res.data:', res?.data)
        console.log('🔍 res.data.data:', res?.data?.data)
        const responseData = res?.data?.data || res?.data || null
        console.log('🔍 Final data being set:', responseData)
        console.log('🔍 Credentials in data:', responseData?.credentials)
        setData(responseData)
      })
      .catch((err) => {
        console.error('❌ API Error:', err)
        toast.error('Failed to load workspace details')
      })
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Loading workspace...</p>
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center">
            <Building2 className="w-8 h-8 text-red-400" />
          </div>
          <p className="text-slate-700 font-semibold text-lg">Workspace not found</p>
          <button
            onClick={() => navigate('/app-management/listing')}
            className="px-5 py-2 bg-[#0c3b73] text-white text-sm rounded-xl hover:bg-[#0a2f5c] transition"
          >
            Back to Listing
          </button>
        </div>
      </div>
    )
  }

  const isActive  = data.is_active !== false && data.isActive !== false
  const software  = data.software || 'crm'
  const createdAt = data.created_at || data.createdAt
  
  // Debug logging
  console.log('🎯 Rendering AppDetails with data:', data)
  console.log('🎯 Credentials available:', data.credentials)
  console.log('🎯 Credentials check:', !!data.credentials)

  return (
    <div className="min-h-screen space-y-5">

      {/* ── Header ── */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">

          {/* Left */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition flex-shrink-0"
            >
              <ArrowLeft className="w-5 h-5 text-slate-700" />
            </button>

            {data.logo ? (
              <img src={data.logo} alt="logo" className="w-14 h-14 rounded-xl object-contain border border-slate-200 bg-white p-1 flex-shrink-0" />
            ) : (
              <div className="w-14 h-14 rounded-xl bg-[#042954] flex items-center justify-center flex-shrink-0">
                <Building2 className="w-7 h-7 text-white" />
              </div>
            )}

            <div>
              <h1 className="text-2xl font-semibold text-slate-800">{data.name}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className={`px-3 py-0.5 rounded-full text-xs font-medium ${isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  {isActive ? 'Active' : 'Inactive'}
                </span>
                <span className={`px-3 py-0.5 rounded-full text-xs font-medium ${
                  software === 'crm' ? 'bg-blue-100 text-blue-700' :
                  software === 'hr'  ? 'bg-green-100 text-green-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {SOFTWARE_LABEL[software] || software}
                </span>
              </div>
            </div>
          </div>

          {/* Right — subdomain */}
          <div className="text-left md:text-right border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 w-full md:w-auto">
            <p className="text-xs text-slate-400 font-medium">Subdomain</p>
            <p className="text-sm font-mono font-medium text-slate-700 mt-1 bg-slate-100 px-2 py-0.5 rounded inline-block">
              {data.subdomain || '—'}
            </p>
          </div>
        </div>
      </div>

      {/* ── Stats Row ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard title="Software"   value={SOFTWARE_LABEL[software] || software} icon={Layers}    color="#0F3B73" />
        <StatCard title="Status"     value={isActive ? 'Active' : 'Inactive'}     icon={BadgeCheck} color={isActive ? '#2F6F4F' : '#8B2E2E'} />
        <StatCard title="Database"   value={data.dbUri ? 'Custom DB' : 'Shared'}  icon={Database}   color="#1E4E8C" />
        <StatCard
          title="Registered"
          value={createdAt ? new Date(createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'}
          icon={Calendar}
          color="#7C3AED"
        />
      </div>

      {/* ── Detail + Credentials ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Company Info */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-800">Company Information</h2>
              <p className="text-xs text-slate-400">Workspace details & contact info</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <InfoRow icon={Building2}  label="Company Name"  value={data.name} />
            <InfoRow icon={Layers}     label="Software Type" value={SOFTWARE_LABEL[software] || software} />
            <InfoRow icon={BadgeCheck} label="Subdomain"     value={data.subdomain} mono />
            <InfoRow icon={BadgeCheck} label="Status"        value={isActive ? 'Active' : 'Inactive'} />
            {data.email   && <InfoRow icon={Mail}    label="Email"   value={data.email} />}
            {data.phone   && <InfoRow icon={Phone}   label="Phone"   value={data.phone} />}
            {data.address && <InfoRow icon={MapPin}  label="Address" value={data.address} />}
            {data.website && <InfoRow icon={Globe}   label="Website" value={data.website} />}
            {data.dbUri   && <InfoRow icon={Database} label="Database" value="Custom DB configured" />}
            {createdAt    && (
              <InfoRow
                icon={Calendar}
                label="Registered On"
                value={new Date(createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
              />
            )}
          </div>
        </div>

        {/* Credentials */}
        <div>
          {(() => {
            console.log('🔑 Rendering Credentials Section')
            console.log('🔑 data.credentials:', data.credentials)
            console.log('🔑 Type:', typeof data.credentials)
            console.log('🔑 Is truthy:', !!data.credentials)
            return null
          })()}
          
          {data.credentials ? (
            <CredentialsCard credentials={data.credentials} />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col items-center justify-center gap-3 text-center h-full min-h-[200px]">
              <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6 text-slate-400" />
              </div>
              <p className="text-sm font-medium text-slate-600">No credentials available</p>
              <p className="text-xs text-slate-400">Admin credentials will appear here once generated.</p>
              <p className="text-xs text-red-400 mt-2">Debug: {JSON.stringify(data.credentials)}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default AppDetails
