import React, { useState } from 'react'
import { Modal, Tag, Select } from 'antd'
import {
  User, Phone, Mail, Building2, Calendar,
  Clock, MessageSquare, Star,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { patchRequest } from '../../../Helpers'

const { Option } = Select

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

const Row = ({ icon, label, value }) => {
  if (!value) return null
  return (
    <div className="flex items-start gap-3 py-2.5 border-b border-gray-50 last:border-0">
      <div className="mt-0.5 flex-shrink-0 text-gray-400">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-gray-400 font-medium uppercase tracking-wide leading-none mb-1">{label}</p>
        <p className="text-sm text-gray-800 font-medium break-all">{value}</p>
      </div>
    </div>
  )
}

const LeadDetailModal = ({ open, data, onClose, onRefresh }) => {
  const [status,  setStatus]  = useState(data?.status  || 'new')
  const [saving,  setSaving]  = useState(false)

  if (!data) return null

  const handleStatusChange = async (val) => {
    setSaving(true)
    try {
      await patchRequest({ url: `crm-leads/${data._id}`, cred: { status: val } })
      setStatus(val)
      toast.success('Status updated')
      onRefresh?.()
    } catch { toast.error('Failed to update status') }
    finally  { setSaving(false) }
  }

  const fmt = (d) =>
    d ? new Date(d).toLocaleString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    }) : null

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={520}
      title={
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#0c3b73]/10 flex items-center justify-center border border-[#0c3b73]/20">
            <span className="text-sm font-bold text-[#0c3b73] uppercase">
              {(data.full_name || '?')[0]}
            </span>
          </div>
          <div>
            <p className="font-semibold text-gray-800 text-base leading-tight">{data.full_name}</p>
            <p className="text-xs text-gray-400 font-normal">{data.email}</p>
          </div>
        </div>
      }
    >
      {/* Status + Source */}
      <div className="flex items-center gap-2 mb-4 pt-1 flex-wrap">
        <Tag color={STATUS_CFG[status]?.color || 'default'} className="text-xs px-2 py-0.5">
          {STATUS_CFG[status]?.label || status}
        </Tag>
        {data.source && (
          <Tag color="geekblue" className="text-xs capitalize">
            {SOURCE_LABEL[data.source] || data.source}
          </Tag>
        )}
        {data.trial_requested && (
          <Tag color="orange" className="text-xs">Trial Requested</Tag>
        )}
      </div>

      {/* Contact Info */}
      <div className="bg-gray-50 rounded-xl p-4 mb-4">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Contact Details</p>
        <Row icon={<User     size={15} />} label="Full Name"    value={data.full_name}    />
        <Row icon={<Mail     size={15} />} label="Email"        value={data.email}        />
        <Row icon={<Phone    size={15} />} label="Phone"        value={data.phone}        />
        <Row icon={<Building2 size={15} />} label="Company"     value={data.company_name} />
        <Row icon={<User     size={15} />} label="Designation"  value={data.designation}  />
        <Row icon={<Star     size={15} />} label="Team Size"    value={data.team_size ? `${data.team_size} people` : null} />
      </div>

      {/* Message */}
      {data.message && (
        <div className="bg-blue-50 rounded-xl p-4 mb-4 border border-blue-100">
          <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2 flex items-center gap-1">
            <MessageSquare size={12} /> Message
          </p>
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{data.message}</p>
        </div>
      )}

      {/* Update Status */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Update Status</p>
        <Select
          value={status}
          onChange={handleStatusChange}
          loading={saving}
          style={{ width: '100%' }}
          size="middle"
        >
          {Object.entries(STATUS_CFG).map(([v, c]) => (
            <Option key={v} value={v}>
              <Tag color={c.color} className="text-xs mr-1">{c.label}</Tag>
            </Option>
          ))}
        </Select>
      </div>

      {/* Timestamps */}
      <div className="flex gap-4 text-xs text-gray-400 pt-1 flex-wrap">
        {data.created_at && (
          <div className="flex items-center gap-1">
            <Calendar size={12} />
            <span>Created: {fmt(data.created_at)}</span>
          </div>
        )}
        {data.next_followup && (
          <div className="flex items-center gap-1">
            <Clock size={12} />
            <span>Next Follow-up: {fmt(data.next_followup)}</span>
          </div>
        )}
      </div>
    </Modal>
  )
}

export default LeadDetailModal
