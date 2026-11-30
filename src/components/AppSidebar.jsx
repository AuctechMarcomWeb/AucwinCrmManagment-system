import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import {
  CSidebar,
  CSidebarBrand,
  CSidebarHeader,
} from '@coreui/react'
import { AppSidebarNav } from './AppSidebarNav'
import useNav from '../_nav'

const AppSidebar = () => {
  const navigation  = useNav()
  const dispatch    = useDispatch()
  const unfoldable  = useSelector((state) => state.sidebarUnfoldable)
  const sidebarShow = useSelector((state) => state.sidebarShow)

  return (
    <CSidebar
      style={{ zIndex: '3' }}
      className="border-end"
      colorScheme="dark"
      position="fixed"
      unfoldable={unfoldable}
      visible={sidebarShow}
    >
      <CSidebarHeader style={{ backgroundColor: '#042954' }} className="border-bottom">
        <CSidebarBrand style={{ textAlign: 'center', padding: '12px 16px' }} to="/">
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
            <span style={{ color: '#fabf22', fontWeight: 800, fontSize: '18px', letterSpacing: '0.5px', lineHeight: 1.2 }}>
              AucWin CRM
            </span>
            <span style={{ color: '#93c5fd', fontSize: '10px', fontWeight: 400 }}>
              Admin Panel
            </span>
          </div>
        </CSidebarBrand>
      </CSidebarHeader>
      <AppSidebarNav items={navigation} />
    </CSidebar>
  )
}

export default React.memo(AppSidebar)
