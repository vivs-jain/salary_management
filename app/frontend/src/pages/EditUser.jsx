
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getUser, updateUser } from '../services/userService'

function EditUser() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    password_confirmation: '',
    active: true
  })

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [errors, setErrors] = useState({})

  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await getUser(id)
        const user = response.user

        setFormData({
          first_name: user.first_name || '',
          last_name: user.last_name || '',
          email: user.email || '',
          password: '',
          password_confirmation: '',
          active: Boolean(user.active)
        })
      } catch (err) {
        setError(err.message || 'Unable to load user')
      } finally {
        setLoading(false)
      }
    }

    loadUser()
  }, [id])

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target

    setFormData((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value
    }))

    setErrors((previous) => ({
      ...previous,
      [name]: ''
    }))
  }

  const validate = () => {
    const newErrors = {}

    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required'
    }

    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
    ) {
      newErrors.email = 'Enter a valid email address'
    }

    // Password is optional while editing.
    if (formData.password) {
      if (formData.password.length < 8) {
        newErrors.password =
          'Password must contain at least 8 characters'
      }

      if (!formData.password_confirmation) {
        newErrors.password_confirmation =
          'Please confirm the new password'
      } else if (
        formData.password !== formData.password_confirmation
      ) {
        newErrors.password_confirmation =
          'Passwords do not match'
      }
    } else if (formData.password_confirmation) {
      newErrors.password_confirmation =
        'Enter a new password first'
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!validate()) return

    try {
      setSubmitting(true)

      const payload = {
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim(),
        active: formData.active
      }

      if (formData.password) {
        payload.password = formData.password
        payload.password_confirmation =
          formData.password_confirmation
      }

      await updateUser(id, payload)

      navigate(`/users/${id}`, {
        replace: true,
        state: { message: 'User updated successfully.' }
      })
    } catch (err) {
      setError(err.message || 'Unable to update user')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status" />
        <p className="text-muted mt-2">Loading user...</p>
      </div>
    )
  }

  if (error && !formData.email) {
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

  const renderError = (field) => (
    errors[field] ? (
      <div className="invalid-feedback">{errors[field]}</div>
    ) : null
  )

  return (
    <div className="container-fluid">
      <div className="mb-4">
        <h3 className="mb-1">Edit User</h3>
        <p className="text-muted mb-0">
          Update user information and account settings.
        </p>
      </div>

      <div className="card shadow-sm">
        <div className="card-body p-4">
          {error && (
            <div className="alert alert-danger">{error}</div>
          )}

          <form onSubmit={handleSubmit}>
            <h5 className="mb-3">Personal Information</h5>

            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">First Name *</label>
                <input
                  name="first_name"
                  className={`form-control ${
                    errors.first_name ? 'is-invalid' : ''
                  }`}
                  value={formData.first_name}
                  onChange={handleChange}
                />
                {renderError('first_name')}
              </div>

              <div className="col-md-6">
                <label className="form-label">Last Name *</label>
                <input
                  name="last_name"
                  className={`form-control ${
                    errors.last_name ? 'is-invalid' : ''
                  }`}
                  value={formData.last_name}
                  onChange={handleChange}
                />
                {renderError('last_name')}
              </div>

              <div className="col-md-12">
                <label className="form-label">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  className={`form-control ${
                    errors.email ? 'is-invalid' : ''
                  }`}
                  value={formData.email}
                  onChange={handleChange}
                />
                {renderError('email')}
              </div>
            </div>

            <hr className="my-4" />

            <h5 className="mb-2">Change Password</h5>
            <p className="text-muted small">
              Leave both fields blank to keep the existing password.
            </p>

            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">New Password</label>
                <input
                  type="password"
                  name="password"
                  autoComplete="new-password"
                  className={`form-control ${
                    errors.password ? 'is-invalid' : ''
                  }`}
                  value={formData.password}
                  onChange={handleChange}
                />
                {renderError('password')}
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  name="password_confirmation"
                  autoComplete="new-password"
                  className={`form-control ${
                    errors.password_confirmation
                      ? 'is-invalid'
                      : ''
                  }`}
                  value={formData.password_confirmation}
                  onChange={handleChange}
                />
                {renderError('password_confirmation')}
              </div>
            </div>

            <hr className="my-4" />

            <h5 className="mb-3">Account Settings</h5>

            <div className="form-check form-switch">
              <input
                className="form-check-input"
                type="checkbox"
                role="switch"
                id="active"
                name="active"
                checked={formData.active}
                onChange={handleChange}
              />
              <label className="form-check-label" htmlFor="active">
                Active Account
              </label>
            </div>

            <div className="mt-4 d-flex gap-2">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => navigate(`/users/${id}`)}
                disabled={submitting}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default EditUser
