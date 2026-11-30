import React, { useState, useEffect } from 'react'
import { Modal, Select } from 'antd'
import { Loader2, Users } from 'lucide-react'
import toast from 'react-hot-toast'
import { patchRequest } from '../../../Helpers'

const { Option } = Select

const STATUSES  = ['new','contacted','demo_scheduled','demo_done','converted','lost','junk']
const PRIORITIES = ['low','medium','high']
const STATUS_LABEL = {
  new: 'New', contacted: 'Contacted', demo_scheduled: 'Demo Scheduled',
  demo_done: 'Demo Done', converted: 'Converted', lost: 'Lost', junk: 'Junk',
}

const LeadUpdateModal = ({ open, lead, onClose, refresh }) => {
  const [form, setForm] = useState({
    status: 'new', priority: 'medium', notes: '', next_followup: '',
    phone: '', company_name: '', designation: '', team_size: '',
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (lead) {
      setForm({
        status:        lead.status       || 'new',
        priority:      lead.priority     || 'medium',
        notes:         lead.notes        || '',
        next_followup: lead.next_followup
          ? new Date(lead.next_followup).toISOString().slice(0, 16)
          : '',
        phone:         lead.phone        || '',
        company_name:  lead.company_name || '',
        designation:   lead.designation  || '',
        team_size:     lead.team_size    || '',
      })
    }
  }, [lead])

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleSubmit = async () => {
    setLoading(true)
    try {
      const payload = {
        status:       form.status,
        priority:     form.priority,
        notes:        form.notes,
        next_followup: form.next_followup ? new Date(form.next_followup).toISOString() : null,
        phone:        form.phone        || null,
        company_name: form.company_name || null,
        designation:  form.designation  || null,
        team_size:    form.team_size    ? Number(form.team_size) : null,
      }
      await patchRequest({ url: `crm-leads/${lead._id}`, cred: payload })
      toast.success('Lead updated successfully')
      refresh?.()
      onClose()
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Update failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={
        <div className="flex items-center gap-2">
          <Users size={17} className="text-[#0c3b73]" />
          <span className="font-semibold text-gray-800">Update Lead</span>
          {lead?.full_name && <span className="text-sm text-gray-400 font-normal">— {lead.full_name}</span>}
        </div>
      }
      footer={null}
      width={520}
      destroyOnClose
    >
      <div className="space-y-4 py-2">

        {/* Status + Priority */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Status</label>
            <Select value={form.status} onChange={(v) => set('status', v)} className="w-full" size="middle">
              {STATUSES.map((s) => <Option key={s} value={s}>{STATUS_LABEL[s]}</Option>)}
            </Select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Priority</label>
            <Select value={form.priority} onChange={(v) => set('priority', v)} className="w-full" size="middle">
              {PRIORITIES.map((p) => <Option key={p} value={p} className="capitalize">{p.charAt(0).toUpperCase() + p.slice(1)}</Option>)}
            </Select>
          </div>
        </div>

        {/* Company + Designation */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Company Name</label>
            <input
              value={form.company_name}
              onChange={(e) => set('company_name', e.target.value)}
              placeholder="Company"
              className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Designation</label>
            <input
              value={form.designation}
              onChange={(e) => set('designation', e.target.value)}
              placeholder="e.g. CEO"
              className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
            />
          </div>
        </div>

        {/* Phone + Team Size */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              placeholder="+91..."
              className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1">Team Size</label>
            <input
              type="number"
              min="1"
              value={form.team_size}
              onChange={(e) => set('team_size', e.target.value)}
              placeholder="e.g. 10"
              className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
            />
          </div>
        </div>

        {/* Next Follow-up */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Next Follow-up Date</label>
          <input
            type="datetime-local"
            value={form.next_followup}
            onChange={(e) => set('next_followup', e.target.value)}
            className="w-full h-9 px-3 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73]"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 mb-1">Internal Notes</label>
          <textarea
            value={form.notes}
            onChange={(e) => set('notes', e.target.value)}
            placeholder="Add notes about this lead..."
            rows={3}
            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0c3b73] resize-none"
          />
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-5 py-2 rounded-lg bg-[#0c3b73] hover:bg-[#0a2f5c] text-white text-sm transition flex items-center gap-2 disabled:opacity-60"
          >
            {loading && <Loader2 size={14} className="animate-spin" />}
            Save Changes
          </button>
        </div>
      </div>
    </Modal>
  )
}

export default LeadUpdateModal
