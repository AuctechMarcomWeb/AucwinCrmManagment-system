import React from 'react'
import { Construction } from 'lucide-react'

const ComingSoon = ({ title = 'Coming Soon' }) => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-5">
    <div className="w-20 h-20 rounded-2xl bg-amber-50 flex items-center justify-center">
      <Construction size={36} className="text-amber-500" />
    </div>
    <div>
      <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
      <p className="text-gray-400 text-sm mt-2">This section is under development. Coming soon!</p>
    </div>
    <div className="flex gap-2">
      {[...Array(3)].map((_, i) => (
        <div
          key={i}
          className="w-2 h-2 rounded-full bg-[#042954] animate-bounce"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  </div>
)

export default ComingSoon
