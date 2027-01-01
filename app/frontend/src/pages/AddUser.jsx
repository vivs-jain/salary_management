
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createUser } from '../services/userService'

function AddUser() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    password_confirmation: '',
    active: true
  })

  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')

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

    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must contain at least 8 characters'
    }

    if (!formData.password_confirmation) {
      newErrors.password_confirmation =
        'Please confirm the password'
    } else if (
      formData.password !== formData.password_confirmation
    ) {
      newErrors.password_confirmation = 'Passwords do not match'
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setApiError('')

    if (!validate()) return

    try {
      setSubmitting(true)

      await createUser(formData)

      navigate('/users', {
        replace: true,
        state: { message: 'User created successfully.' }
      })
    } catch (error) {
      setApiError(error.message || 'Unable to create user')
    } finally {
      setSubmitting(false)
    }
  }

  const renderError = (field) => {
    if (!errors[field]) return null

    return (
      <div className="invalid-feedback">
        {errors[field]}
      </div>
    )
  }

  return (
    <div className="container-fluid">
      <div className="mb-4">
        <h3 className="mb-1">Add New User</h3>
        <p className="text-muted mb-0">
          Create a new application user.
        </p>
      </div>

      <div className="card shadow-sm">
        <div className="card-body p-4">
          {apiError && (
            <div className="alert alert-danger" role="alert">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <h5 className="mb-3">Personal Information</h5>

            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">
                  First Name *
                </label>
                <input
                  type="text"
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
                <label className="form-label">
                  Last Name *
                </label>
                <input
                  type="text"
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
                <label className="form-label">
                  Email Address *
                </label>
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

            <h5 className="mb-3">Login Credentials</h5>

            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label">
                  Password *
                </label>
                <input
                  type="password"
                  name="password"
                  className={`form-control ${
                    errors.password ? 'is-invalid' : ''
                  }`}
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
                {renderError('password')}
                <small className="text-muted">
                  Minimum 8 characters.
                </small>
              </div>

              <div className="col-md-6">
                <label className="form-label">
                  Confirm Password *
                </label>
                <input
                  type="password"
                  name="password_confirmation"
                  className={`form-control ${
                    errors.password_confirmation ? 'is-invalid' : ''
                  }`}
                  value={formData.password_confirmation}
                  onChange={handleChange}
                  autoComplete="new-password"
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
                {submitting ? 'Creating...' : 'Create User'}
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => navigate('/users')}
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

export default AddUser
