import { deleteCookie } from '../Hooks/cookie'
import axios from 'axios'
import Cookies from 'js-cookie'

const BASE_URL = import.meta.env.VITE_API_BASE_URL

// Debug: Log the BASE_URL being used
console.log('🔧 API BASE_URL:', BASE_URL)
console.log('🔧 All Env Variables:', import.meta.env)

export const COOKIE_NAME = 'aucwin_crm_admin'

// Platform workspace — for managing all companies
const WORKSPACE_ID = import.meta.env.VITE_WORKSPACE_ID || 'platform'

const getHeaders = () => {
  const tok = Cookies.get(COOKIE_NAME)
  return {
    ...(tok ? { Authorization: `Bearer ${tok}` } : {}),
    'x-workspace-id': WORKSPACE_ID,
    'x-software':     'crm',
  }
}

const api = axios.create({ baseURL: BASE_URL, withCredentials: true })

api.interceptors.request.use((config) => {
  config.headers = { ...config.headers, ...getHeaders() }
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401 && Cookies.get(COOKIE_NAME)) {
      deleteCookie(COOKIE_NAME)
      localStorage.removeItem('aucwin_crm_user')
      if (typeof window !== 'undefined') window.location.href = '/login'
    }
    return Promise.reject(err)
  },
)

export const getRequest    = (url)             => api.get(url)
export const postRequest   = ({ url, cred })   => api.post(url, cred)
export const putRequest    = ({ url, cred })   => api.put(url, cred)
export const patchRequest  = ({ url, cred })   => api.patch(url, cred)
export const deleteRequest = (url)             => api.delete(url)
export const fileUpload    = ({ url, cred })   =>
  api.post(url, cred, { headers: { 'Content-Type': 'multipart/form-data' } })
