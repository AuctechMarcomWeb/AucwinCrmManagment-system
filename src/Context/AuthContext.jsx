import React, { createContext, useState, useContext } from 'react'

const RolesContext = createContext()

export const RolesProvider = ({ children }) => {
  const [role, setRole] = useState(null)
  return (
    <RolesContext.Provider value={{ role, setRole }}>
      {children}
    </RolesContext.Provider>
  )
}

export const useRoles = () => useContext(RolesContext)
