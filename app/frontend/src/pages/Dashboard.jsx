
import React from 'react'
import { useAuth } from '../contexts/AuthContext'

function Dashboard() {
  const { user } = useAuth()

  return (
    <div className="container-fluid">

      <h3 className="mb-4">Dashboard</h3>

      <div className="card shadow-sm">
        <div className="card-body p-4">

          <h4>Welcome to ACME Salary Management</h4>

          <p className="text-muted mt-3">
            You have successfully logged in.
          </p>

          <hr />

          <h5>Logged-in User Details</h5>

          <p>
            <strong>Name:</strong>{' '}
            {user.first_name} {user.last_name}
          </p>

          <p>
            <strong>Email:</strong> {user.email}
          </p>

        </div>
      </div>

    </div>
  )
}

export default Dashboard
