import React, { useState, useEffect } from 'react'
import { Modal } from 'antd'
import { Users, Mail, Shield, Building2, Loader2, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { getRequest } from '../../../Helpers'

const ROLE_COLORS = {
  super_admin: { bg: '#FEF3C7', text: '#92400E', label: 'Super Admin' },
  admin: { bg: '#DBEAFE', text: '#1E40AF', label: 'Admin' },
  employee: { bg: '#E0E7FF', text: '#3730A3', label: 'Employee' },
}

const UsersListModal = ({ open, onClose, companyId, companyName }) => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (open && companyId) {
      fetchUsers()
    }
  }, [open, companyId])

  const fetchUsers = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getRequest(`platform/companies/${companyId}/users`)
      const usersList = res?.data?.data?.users || res?.data?.users || []
      setUsers(usersList)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load users')
      toast.error('Failed to load users')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
            <Users size={20} className="text-blue-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-800">Registered Users</h3>
            <p className="text-xs text-gray-500">{companyName}</p>
          </div>
        </div>
      }
      footer={null}
      width={700}
      destroyOnClose
    >
      <div className="py-2">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 size={32} className="animate-spin text-blue-500 mb-3" />
            <p className="text-sm text-gray-500">Loading users...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mb-3">
              <XCircle size={28} className="text-red-500" />
            </div>
            <p className="text-sm text-gray-700 font-medium">{error}</p>
            <button
              onClick={fetchUsers}
              className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition"
            >
              Try Again
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-3">
              <Users size={28} className="text-gray-400" />
            </div>
            <p className="text-sm text-gray-600 font-medium">No users registered yet</p>
            <p className="text-xs text-gray-400 mt-1">Users will appear here once accounts are created</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2">
            {users.map((user, index) => (
              <div
                key={user.id || user._id || index}
                className="border border-gray-200 rounded-xl p-4 hover:border-blue-300 hover:shadow-sm transition-all bg-white"
              >
                <div className="flex items-start justify-between gap-3">
                  {/* User Info */}
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    {/* Avatar */}
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                      {user.full_name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase() || 'U'}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-gray-800 truncate">
                        {user.full_name || 'No Name'}
                      </h4>
                      
                      {/* 🔥 EMAIL - Highlighted */}
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <Mail size={13} className="text-blue-600 flex-shrink-0" />
                        <span className="text-sm text-blue-700 font-medium truncate">{user.email}</span>
                      </div>

                      {user.phone && (
                        <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-500">
                          <svg className="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          <span>{user.phone}</span>
                        </div>
                      )}

                      {user.department?.name && (
                        <div className="flex items-center gap-1.5 mt-1 text-xs text-gray-500">
                          <Building2 size={12} className="flex-shrink-0" />
                          <span>{user.department.name}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Role Badge */}
                  <div>
                    {user.role && ROLE_COLORS[user.role] ? (
                      <div
                        className="px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5"
                        style={{
                          backgroundColor: ROLE_COLORS[user.role].bg,
                          color: ROLE_COLORS[user.role].text,
                        }}
                      >
                        <Shield size={11} />
                        {ROLE_COLORS[user.role].label}
                      </div>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600">
                        {user.role || 'User'}
                      </span>
                    )}

                    {/* Active/Inactive status */}
                    <div className="mt-2 flex justify-end">
                      {user.is_active !== false ? (
                        <span className="inline-flex items-center gap-1 text-xs text-green-600">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span>
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
                          Inactive
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Registered date */}
                {user.created_at && (
                  <div className="mt-2 pt-2 border-t border-gray-100">
                    <p className="text-xs text-gray-400">
                      Registered: {new Date(user.created_at).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Footer summary */}
        {!loading && !error && users.length > 0 && (
          <div className="mt-4 pt-3 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
            <span>Total Users: <strong className="text-gray-700">{users.length}</strong></span>
            <span>
              Active: <strong className="text-green-600">{users.filter(u => u.is_active !== false).length}</strong>
              {' · '}
              Inactive: <strong className="text-gray-600">{users.filter(u => u.is_active === false).length}</strong>
            </span>
          </div>
        )}
      </div>
    </Modal>
  )
}

export default UsersListModal
