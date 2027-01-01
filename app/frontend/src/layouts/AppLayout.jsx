
import React from 'react'
import { Outlet } from 'react-router-dom'

import Sidebar from './Sidebar'
import Header from './Header'

function AppLayout() {
  return (
    <div className="d-flex min-vh-100">

      <Sidebar />

      <div className="flex-grow-1 bg-light">

        <Header />

        <main className="p-4">
          <Outlet />
        </main>

      </div>

    </div>
  )
}

export default AppLayout
