
import React from 'react'
import { NavLink } from 'react-router-dom'

function Sidebar() {
  const navigationItems = [
    {
      label: 'Dashboard',
      path: '/dashboard',
      icon: 'bi-speedometer2'
    },
    {
      label: 'User Management',
      path: '/users',
      icon: 'bi-people'
    },
    {
      label: 'Role Management',
      path: '/roles',
      icon: 'bi-shield-lock'
    }
  ]

  return (
    <aside className="bg-dark text-white vh-100 p-3"
      style={{ width: '250px', minWidth: '250px' }}>

      <h5 className="mb-4 text-center">
        Salary Management
      </h5>

      <hr className="border-secondary" />

      <ul className="nav nav-pills flex-column gap-2">
        {navigationItems.map(item => (
          <li className="nav-item" key={item.path}>
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                `nav-link text-white ${
                  isActive ? 'active bg-primary' : ''
                }`
              }
            >
              <i className={`${item.icon} me-2`}></i>
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>

    </aside>
  )
}

export default Sidebar
