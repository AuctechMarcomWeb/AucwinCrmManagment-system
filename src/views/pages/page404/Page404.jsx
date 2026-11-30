import React from 'react'
import { useNavigate } from 'react-router-dom'

const Page404 = () => {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <h1 className="text-8xl font-bold text-[#042954]">404</h1>
      <p className="text-xl text-gray-600 mt-4 mb-8">Page not found</p>
      <button onClick={() => navigate('/')} className="px-6 py-2 bg-[#042954] text-white rounded-lg hover:bg-[#0a2f5c] transition">
        Go Home
      </button>
    </div>
  )
}
export default Page404
