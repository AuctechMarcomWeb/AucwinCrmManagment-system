import React, { useContext } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { CContainer, CHeader, CHeaderNav, CHeaderToggler } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilMenu, cilLockLocked } from '@coreui/icons'
import { CDropdown, CDropdownItem, CDropdownMenu, CDropdownToggle } from '@coreui/react'
import { MdArrowDropDown } from 'react-icons/md'
import { deleteCookie } from '../Hooks/cookie'
import { useNavigate } from 'react-router-dom'
import { AppContext } from '../Context/AppContext'
import { COOKIE_NAME } from '../Helpers'

const AppHeader = () => {
  const dispatch    = useDispatch()
  const sidebarShow = useSelector((state) => state.sidebarShow)
  const { user, setUser } = useContext(AppContext)
  const navigate = useNavigate()

  const logOut = (e) => {
    e.preventDefault()
    deleteCookie(COOKIE_NAME)
    localStorage.removeItem('aucwin_crm_user')
    setUser(null)
    navigate('/login')
    window.location.reload()
  }

  return (
    <CHeader position="sticky" className="p-0">
      <CContainer
        fluid
        className="border-bottom px-4 d-flex align-items-center justify-content-between"
        style={{ backgroundColor: '#042954', color: 'white' }}
      >
        {/* LEFT */}
        <div className="d-flex align-items-center gap-3">
          <CHeaderToggler
            onClick={() => dispatch({ type: 'set', sidebarShow: !sidebarShow })}
            style={{ marginInlineStart: '-14px' }}
          >
            <CIcon icon={cilMenu} style={{ color: 'white' }} size="lg" />
          </CHeaderToggler>
        </div>

        {/* RIGHT */}
        <CHeaderNav className="d-flex align-items-center gap-3">
          <CDropdown style={{ height: '50px' }} variant="nav-item">
            <CDropdownToggle placement="bottom-end" className="py-0 pe-0 p-0 m-0" caret={false}>
              <div className="flex items-center">
                <div className="flex text-white items-start">
                  <div className="text-white text-right">
                    <div className="fw-semibold text-capitalize">
                      {user?.full_name || user?.name || 'Super Admin'}
                    </div>
                    <div className="text-xs text-capitalize">SuperAdmin</div>
                  </div>
                  <MdArrowDropDown className="h-4 w-4 text-white" />
                </div>
                <img
                  src="https://cdn-icons-png.flaticon.com/128/3135/3135715.png"
                  alt="Profile"
                  style={{ width: '50px', height: '50px', borderRadius: '50%' }}
                />
              </div>
            </CDropdownToggle>
            <CDropdownMenu
              style={{ overflow: 'hidden', cursor: 'pointer', minWidth: '180px' }}
              className="pt-0 p-0 m-0"
              placement="bottom-end"
            >
              <div className="px-3 py-2 border-bottom bg-light">
                <div className="fw-semibold">Super Admin</div>
              </div>
              <CDropdownItem className="p-2" onClick={logOut}>
                <CIcon icon={cilLockLocked} className="me-2" />
                Log Out
              </CDropdownItem>
            </CDropdownMenu>
          </CDropdown>
        </CHeaderNav>
      </CContainer>
    </CHeader>
  )
}

export default AppHeader
