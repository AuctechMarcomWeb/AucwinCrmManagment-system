import React, { useState, useEffect } from 'react'
import { Modal } from 'antd'
import { LogIn, Loader2, UserCog, User, Users, Check, AlertTriangle, RefreshCw, ExternalLink } from 'lucide-react'
import toast from 'react-hot-toast'
import { getRequest, postRequest } from '../../../Helpers'

// Smart CRM app URL detection - works with any domain
const getCrmAppUrl = () => {
  // Check environment variable first
  const envUrl = import.meta.env.VITE_CRM_APP_URL;
  if (envUrl) return envUrl.replace(/\/$/, '');
  
  // Fallback: guess based on current location
  const protocol = window.location.protocol;
  const port = window.location.port;
  
  // If on localhost:5181 (CRM Management), CRM app is likely on localhost:5173
  if (window.location.hostname === 'localhost' && port === '5181') {
    return `${protocol}//localhost:5173`;
  }
  
  // For production: if on admin.aucwin.com, app is on app.aucwin.com
  const host = window.location.hostname;
  if (host.startsWith('admin.')) {
    const appHost = host.replace('admin.', 'app.');
    return `${protocol}//${appHost}`;
  }
  
  // Default fallback
  return 'http://localhost:5173';
};

const CRM_APP_URL = getCrmAppUrl();

const ROLE_CONFIG = {
  super_admin: { label: 'Super Admin', desc: 'Full workspace control', icon: UserCog, color: '#0c3b73', bg: '#e8f0fb' },
  admin:       { label: 'Admin',       desc: 'Day-to-day operations',  icon: User,    color: '#059669', bg: '#ecfdf5' },
  employee:    { label: 'Employee',    desc: 'Standard user access',   icon: Users,   color: '#7c3aed', bg: '#f5f3ff' },
}

const RoleCard = ({ role, selected, disabled, onClick }) => {
  const cfg = ROLE_CONFIG[role] || ROLE_CONFIG.employee
  const Icon = cfg.icon
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all flex items-center gap-3
        ${disabled ? 'opacity-40 cursor-not-allowed border-gray-100 bg-gray-50' : ''}
        ${!disabled && selected ? 'border-[#0c3b73] bg-blue-50' : ''}
        ${!disabled && !selected ? 'border-gray-200 bg-white hover:border-[#0c3b73] hover:bg-blue-50' : ''}`}
    >
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: selected ? cfg.color : cfg.bg }}>
        <Icon size={18} style={{ color: selected ? '#fff' : cfg.color }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold" style={{ color: selected ? '#0c3b73' : '#1f2937' }}>{cfg.label}</p>
        <p className="text-xs text-gray-400">{cfg.desc}</p>
      </div>
      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0
        ${selected ? 'bg-[#0c3b73] border-[#0c3b73]' : 'border-gray-300 bg-white'}`}>
        {selected && <Check size={10} className="text-white" strokeWidth={3} />}
      </div>
    </button>
  )
}

const QuickLoginModal = ({ open, onClose, company }) => {
  const [step, setStep]               = useState('loading') // loading | choose | logging-in | done | error
  const [users, setUsers]             = useState([])
  const [availableRoles, setRoles]    = useState([])
  const [selectedRole, setSelectedRole] = useState('super_admin')
  const [errorMsg, setErrorMsg]       = useState('')

  useEffect(() => {
    if (!open || !company?._id) return
    setStep('loading')
    setErrorMsg('')

    getRequest(`platform/companies/${company._id || company.id}/users`)
      .then(res => {
        const list = res?.data?.data || []
        setUsers(list)
        // Which roles exist in this workspace?
        const roles = [...new Set(list.map(u => u.role))].filter(r => ROLE_CONFIG[r])
        setRoles(roles.length ? roles : ['super_admin'])
        // Default to super_admin if available, else first role
        setSelectedRole(roles.includes('super_admin') ? 'super_admin' : roles[0])
        setStep('choose')
      })
      .catch(err => {
        // If users endpoint fails, still allow super_admin login
        setRoles(['super_admin'])
        setSelectedRole('super_admin')
        setStep('choose')
      })
  }, [open, company?._id])

  const handleLogin = async () => {
    setStep('logging-in')
    try {
      console.log('🔐 Quick Login Request:', {
        companyId: company._id || company.id,
        role: selectedRole,
        subdomain: company.subdomain
      })

      const res = await postRequest({
        url: `platform/companies/${company._id || company.id}/quick-login`,
        cred: { role: selectedRole },
      })

      console.log('✅ Quick Login Response:', res?.data)

      const { token, workspace, user } = res?.data?.data || {}
      if (!token) throw new Error('No token returned')

      // Confirm returned role matches what was selected
      if (user?.role && user.role !== selectedRole) {
        throw new Error(`Expected ${ROLE_CONFIG[selectedRole]?.label} but got ${user.role}. Please try again.`)
      }

      setStep('done')
      const url = `${CRM_APP_URL}/auto-login?token=${encodeURIComponent(token)}&workspace=${encodeURIComponent(workspace || company.subdomain || '')}`

      console.log('🔗 Opening URL:', url)
      console.log('🌐 CRM_APP_URL:', CRM_APP_URL)
      console.log('🏢 Workspace:', workspace || company.subdomain)

      setTimeout(() => {
        window.open(url, '_blank', 'noopener,noreferrer')
        handleClose()
      }, 500)
    } catch (err) {
      console.error('❌ Quick Login Error:', err)
      const msg = err?.response?.data?.message || err?.message || 'Login failed'
      setErrorMsg(msg)
      setStep('error')
    }
  }

  const handleClose = () => {
    setStep('loading')
    setUsers([])
    setRoles([])
    setErrorMsg('')
    onClose()
  }

  if (!company) return null

  const rolesToShow = availableRoles.length ? availableRoles : ['super_admin', 'admin', 'employee']

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      footer={null}
      width={440}
      destroyOnHidden
      styles={{
        content: { borderRadius: 20, padding: 0, overflow: 'hidden', fontFamily: 'Inter, sans-serif' },
        header:  { padding: '18px 22px 0', marginBottom: 0 },
        body:    { padding: '14px 22px 22px' },
      }}
      title={
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#0c3b73] flex items-center justify-center flex-shrink-0">
            <LogIn size={16} color="#fff" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">Direct Login</p>
            <p className="text-xs text-gray-400 font-normal">{company.name}</p>
          </div>
        </div>
      }
    >
      <div className="space-y-4">

        {/* Company strip */}
        <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
          <div className="w-9 h-9 rounded-lg bg-[#e8f0fb] flex items-center justify-center flex-shrink-0 overflow-hidden">
            {company.logo
              ? <img src={company.logo} alt="" className="w-full h-full object-contain p-0.5" />
              : <span className="text-xs font-bold text-[#0c3b73]">{company.name?.slice(0,2).toUpperCase()}</span>}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-800 truncate">{company.name}</p>
            <p className="text-xs text-gray-400 font-mono">{company.subdomain}</p>
          </div>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
            company.is_active !== false ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'
          }`}>
            {company.is_active !== false ? 'Active' : 'Inactive'}
          </span>
        </div>

        {/* Loading */}
        {step === 'loading' && (
          <div className="py-8 flex flex-col items-center gap-3">
            <Loader2 size={24} className="animate-spin text-[#0c3b73]" />
            <p className="text-sm text-gray-400">Loading workspace users…</p>
          </div>
        )}

        {/* Choose role */}
        {step === 'choose' && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Select Role</p>
            {['super_admin', 'admin'].map(role => {
              const hasUsers = availableRoles.includes(role)
              return (
                <RoleCard
                  key={role}
                  role={role}
                  selected={selectedRole === role}
                  disabled={!hasUsers}
                  onClick={() => hasUsers && setSelectedRole(role)}
                />
              )
            })}
            {!availableRoles.includes('admin') && (
              <p className="text-xs text-gray-400 text-center pt-1">
                Admin role has no users in this workspace yet
              </p>
            )}
          </div>
        )}

        {/* Logging in */}
        {step === 'logging-in' && (
          <div className="py-8 flex flex-col items-center gap-3">
            <Loader2 size={24} className="animate-spin text-[#0c3b73]" />
            <p className="text-sm font-medium text-gray-700">
              Logging in as {ROLE_CONFIG[selectedRole]?.label || selectedRole}…
            </p>
          </div>
        )}

        {/* Done */}
        {step === 'done' && (
          <div className="py-8 flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center">
              <ExternalLink size={22} className="text-green-600" />
            </div>
            <p className="text-sm font-semibold text-gray-800">Opening CRM in new tab…</p>
          </div>
        )}

        {/* Error */}
        {step === 'error' && (
          <div className="flex items-start gap-3 p-3 rounded-xl bg-red-50 border border-red-100">
            <AlertTriangle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-700">Login Failed</p>
              <p className="text-xs text-red-500 mt-0.5">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* Footer buttons */}
        <div className="flex gap-2 pt-2 border-t border-gray-100">
          <button onClick={handleClose}
            className="flex-1 h-9 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition">
            Cancel
          </button>

          {step === 'choose' && (
            <button onClick={handleLogin}
              className="flex-[2] h-9 rounded-xl bg-[#0c3b73] hover:bg-[#0a2f5c] text-white text-sm font-semibold flex items-center justify-center gap-2 transition">
              <LogIn size={14} />
              Open as {ROLE_CONFIG[selectedRole]?.label || selectedRole}
            </button>
          )}

          {(step === 'logging-in' || step === 'done') && (
            <button disabled
              className="flex-[2] h-9 rounded-xl bg-[#0c3b73] opacity-60 text-white text-sm flex items-center justify-center gap-2 cursor-not-allowed">
              <Loader2 size={13} className="animate-spin" /> Opening…
            </button>
          )}

          {step === 'error' && (
            <button onClick={() => { setStep('choose'); setErrorMsg('') }}
              className="flex-[2] h-9 rounded-xl bg-[#0c3b73] hover:bg-[#0a2f5c] text-white text-sm flex items-center justify-center gap-2 transition">
              <RefreshCw size={13} /> Retry
            </button>
          )}
        </div>
      </div>
    </Modal>
  )
}

export default QuickLoginModal
