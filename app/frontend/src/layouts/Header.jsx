
import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

function Header() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await signOut()
      navigate('/login', { replace: true })
    } catch (error) {
      alert('Unable to logout. Please try again.')
    }
  }

  return (
    <header className="bg-white border-bottom px-4 py-3">
      <div className="d-flex justify-content-between align-items-center">

        <h5 className="mb-0">
          Salary Management
        </h5>

        <div className="d-flex align-items-center gap-3">
          <span className="text-muted">
            {user?.first_name} {user?.last_name}
          </span>

          <button
            className="btn btn-outline-danger btn-sm"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

      </div>
    </header>
  )
}

export default Header
