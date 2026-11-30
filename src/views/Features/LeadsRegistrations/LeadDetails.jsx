import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Users, Mail, Phone, Building2, Calendar,
  Tag as TagIcon, AlertCircle, CheckCircle2, FileText,
  TrendingUp, Clock, Star,
} from 'lucide-react'
import { Tag, Skeleton } from 'antd'
import toast from 'react-hot-toast'
import { getRequest } from '../../../Helpers'
import LeadUpdateModal from './LeadUpdateModal'

const STATUS_CFG = {
  new:            { color: 'blue',    label: 'New'            },
  contacted:      { color: 'orange',  label: 'Contacted'      },
  demo_scheduled: { color: 'purple',  label: 'Demo Scheduled' },
  demo_done:      { color: 'cyan',    label: 'Demo Done'      },
  converted:      { color: 'green',   label: 'Converted ✓'   },
  lost:           { color: 'red',     label: 'Lost'           },
  junk:           { color: 'default', label: 'Junk'           },
}
const PRIORITY_CFG = {
  high:   { color: 'red',     label: 'High'   },
  medium: { color: 'orange',  label: 'Medium' },
  low:    { color: 'default', label: 'Low'    },
}
const SOURCE_LABEL = {
  website: 'Website', referral: 'Referral', social_media: 'Social Media',
  facebook: 'Facebook', phone: 'Phone', walk_in: 'Walk-In',
  advertisement: 'Advertisement', other: 'Other',
}

function InfoRow({ icon: Icon, label, value, mono }) {
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-slate-100 last:border-0">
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

const LeadDetails = () => {
  const { id }   = useParams()
  const navigate = useNavigate()
  const [data,         setData]         = useState(null)
  const [loading,      setLoading]      = useState(true)
  const [updateModal,  setUpdateModal]  = useState(false)

  const fetchLead = () => {
    setLoading(true)
    getRequest(`crm-leads/${id}`)
      .then((res) => setData(res?.data?.data || null))
      .catch(() => toast.error('Failed to load lead details'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { if (id) fetchLead() }, [id])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin" />
        <p className="text-sm text-slate-500">Loading lead...</p>
      </div>
    </div>
  )

  if (!data) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center">
          <Users className="w-8 h-8 text-red-400" />
        </div>
        <p className="text-slate-700 font-semibold text-lg">Lead not found</p>
        <button onClick={() => navigate('/leads-registrations')}
          className="px-5 py-2 bg-[#0c3b73] text-white text-sm rounded-xl hover:bg-[#0a2f5c] transition">
          Back to Leads
        </button>
      </div>
    </div>
  )

  const status   = STATUS_CFG[data.status]   || {}
  const priority = PRIORITY_CFG[data.priority] || {}

  return (
    <div className="min-h-screen space-y-5">

      {/* ── Header ── */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center hover:bg-slate-200 transition">
              <ArrowLeft className="w-5 h-5 text-slate-700" />
            </button>
            <div className="w-14 h-14 rounded-xl bg-[#042954] flex items-center justify-center flex-shrink-0">
              <Users className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-slate-800">{data.full_name}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <Tag color={status.color}>{status.label || data.status}</Tag>
                <Tag color={priority.color}>{priority.label || data.priority}</Tag>
                {data.trial_requested && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-700">Trial Requested</span>
                )}
                {data.is_converted && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">✓ Converted</span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={() => setUpdateModal(true)}
            className="bg-[#0c3b73] hover:bg-[#0a2f5c] text-white px-4 py-2 rounded-xl text-sm flex items-center gap-2 transition"
          >
            <Star size={14} /> Update Lead
          </button>
        </div>
      </div>

      {/* ── Detail Cards ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

        {/* Contact Info */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-800">Lead Information</h2>
              <p className="text-xs text-slate-400">Contact &amp; company details</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <InfoRow icon={Users}     label="Full Name"    value={data.full_name} />
            <InfoRow icon={Mail}      label="Email"        value={data.email} />
            <InfoRow icon={Phone}     label="Phone"        value={data.phone} />
            <InfoRow icon={Building2} label="Company"      value={data.company_name} />
            <InfoRow icon={TagIcon}   label="Designation"  value={data.designation} />
            <InfoRow icon={Users}     label="Team Size"    value={data.team_size ? `${data.team_size} people` : null} />
            <InfoRow icon={TrendingUp} label="Source"      value={SOURCE_LABEL[data.source] || data.source} />
            <InfoRow icon={Star}      label="Software Interest" value={data.software_interest?.join(', ')?.toUpperCase()} />
            <InfoRow icon={Calendar}  label="Registered On"
              value={data.created_at ? new Date(data.created_at).toLocaleDateString('en-IN', { day:'2-digit', month:'long', year:'numeric' }) : null} />
            {data.converted_at && (
              <InfoRow icon={CheckCircle2} label="Converted On"
                value={new Date(data.converted_at).toLocaleDateString('en-IN', { day:'2-digit', month:'long', year:'numeric' })} />
            )}
            {data.next_followup && (
              <InfoRow icon={Clock} label="Next Follow-up"
                value={new Date(data.next_followup).toLocaleString('en-IN', { day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })} />
            )}
          </div>
        </div>

        {/* Notes & Message */}
        <div className="space-y-5">
          {/* Message */}
          {data.message && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                  <FileText className="w-4 h-4 text-blue-600" />
                </div>
                <h3 className="text-sm font-semibold text-slate-800">Enquiry Message</h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3">{data.message}</p>
            </div>
          )}

          {/* Notes */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-9 h-9 rounded-xl bg-purple-50 flex items-center justify-center">
                <AlertCircle className="w-4 h-4 text-purple-600" />
              </div>
              <h3 className="text-sm font-semibold text-slate-800">Internal Notes</h3>
            </div>
            {data.notes
              ? <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3">{data.notes}</p>
              : <p className="text-xs text-slate-400 italic text-center py-4">No notes added yet</p>}
          </div>
        </div>
      </div>

      {/* Update Modal */}
      {updateModal && (
        <LeadUpdateModal
          open={updateModal}
          lead={data}
          onClose={() => setUpdateModal(false)}
          refresh={fetchLead}
        />
      )}
    </div>
  )
}

export default LeadDetails
