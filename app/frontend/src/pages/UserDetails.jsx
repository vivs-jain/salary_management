
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getUser } from '../services/userService'

function UserDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadUser = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await getUser(id)
        setUser(response.user)
      } catch (err) {
        setError(err.message || 'Unable to load user details')
      } finally {
        setLoading(false)
      }
    }

    loadUser()
  }, [id])

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-muted mt-2">Loading user details...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container-fluid">
        <div className="alert alert-danger">{error}</div>
        <button
          className="btn btn-outline-secondary"
          onClick={() => navigate('/users')}
        >
          Back to Users
        </button>
      </div>
    )
  }

  if (!user) return null

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">User Details</h3>
          <p className="text-muted mb-0">
            View application user information.
          </p>
        </div>

        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-secondary"
            onClick={() => navigate('/users')}
          >
            <i className="bi bi-arrow-left me-2"></i>
            Back
          </button>

          <button
            className="btn btn-primary"
            onClick={() => navigate(`/users/${user.id}/edit`)}
          >
            <i className="bi bi-pencil me-2"></i>
            Edit User
          </button>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-body p-4">
          <div className="d-flex align-items-center gap-3 mb-4">
            <div
              className="rounded-circle bg-primary text-white d-flex
                         align-items-center justify-content-center"
              style={{ width: 60, height: 60, fontSize: 24 }}
            >
              {user.first_name?.charAt(0).toUpperCase()}
            </div>

            <div>
              <h4 className="mb-1">
                {user.first_name} {user.last_name}
              </h4>

              <span
                className={`badge ${
                  user.active ? 'bg-success' : 'bg-secondary'
                }`}
              >
                {user.active ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>

          <hr />

          <h5 className="mb-3">Personal Information</h5>

          <div className="row g-3">
            <div className="col-md-6">
              <label className="text-muted small">User ID</label>
              <p>{user.id}</p>
            </div>

            <div className="col-md-6">
              <label className="text-muted small">Email Address</label>
              <p>{user.email}</p>
            </div>

            <div className="col-md-6">
              <label className="text-muted small">First Name</label>
              <p>{user.first_name}</p>
            </div>

            <div className="col-md-6">
              <label className="text-muted small">Last Name</label>
              <p>{user.last_name}</p>
            </div>
          </div>

          <hr />

          <h5 className="mb-3">Account Information</h5>

          <div className="row g-3">
            <div className="col-md-6">
              <label className="text-muted small">Account Status</label>
              <p>{user.active ? 'Active' : 'Inactive'}</p>
            </div>

            <div className="col-md-6">
              <label className="text-muted small">Last Login</label>
              <p>
                {user.last_login_at
                  ? new Date(user.last_login_at).toLocaleString()
                  : 'Never'}
              </p>
            </div>

            <div className="col-md-6">
              <label className="text-muted small">Created At</label>
              <p>
                {user.created_at
                  ? new Date(user.created_at).toLocaleString()
                  : '-'}
              </p>
            </div>
          </div>

          <hr />

          <h5 className="mb-3">Assigned Roles</h5>

          {user.roles?.length ? (
            <div className="d-flex flex-wrap gap-2">
              {user.roles.map((role) => (
                <span className="badge bg-info text-dark" key={role.id}>
                  {role.name}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-muted">No roles assigned.</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default UserDetails
