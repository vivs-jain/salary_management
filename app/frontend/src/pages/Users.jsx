
import { useNavigate } from 'react-router-dom'
import React, { useEffect, useState } from 'react'
import { getUsers } from '../services/userService'

function Users() {
  const [users, setUsers] = useState([])
  const navigate = useNavigate()
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 25,
    total_records: 0,
    total_pages: 0
  })

  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [active, setActive] = useState('')
  const [sort, setSort] = useState('created_at')
  const [direction, setDirection] = useState('desc')

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadUsers = async (page = 1) => {
    try {
      setLoading(true)
      setError('')

      const response = await getUsers({
        page,
        perPage: pagination.per_page,
        search,
        active,
        sort,
        direction
      })

      setUsers(response.users)
      setPagination(response.pagination)
    } catch (err) {
      setError(err.message || 'Unable to load users')
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers(1)
  }, [search, active, sort, direction])

  const handleSearch = (event) => {
    event.preventDefault()
    setSearch(searchInput)
  }

  const handleSort = (column) => {
    if (sort === column) {
      setDirection(direction === 'asc' ? 'desc' : 'asc')
    } else {
      setSort(column)
      setDirection('asc')
    }
  }

  const handlePageChange = (page) => {
    loadUsers(page)
  }

  const getSortIcon = (column) => {
    if (sort !== column) return 'bi-arrow-down-up'
    return direction === 'asc' ? 'bi-sort-up' : 'bi-sort-down'
  }

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h3 className="mb-1">User Management</h3>
          <p className="text-muted mb-0">
            Manage application users and their access.
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => navigate('/users/new')}>
          <i className="bi bi-plus-lg me-2"></i>
          Add User
        </button>  
      </div>

      <div className="card shadow-sm">
        <div className="card-body">
          {/* Search and Filters */}
          <form onSubmit={handleSearch} className="row g-3 mb-4">
            <div className="col-md-6">
              <label className="form-label">Search Users</label>
              <input
                type="text"
                className="form-control"
                placeholder="Search by name or email..."
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">Account Status</label>
              <select
                className="form-select"
                value={active}
                onChange={(event) => setActive(event.target.value)}
              >
                <option value="">All Users</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>

            <div className="col-md-3 d-flex align-items-end gap-2">
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-search me-1"></i>
                Search
              </button>

              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => {
                  setSearchInput('')
                  setSearch('')
                  setActive('')
                }}
              >
                Reset
              </button>
            </div>
          </form>

          {/* Error Message */}
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
              <button
                className="btn btn-sm btn-outline-danger ms-3"
                onClick={() => loadUsers(pagination.current_page)}
              >
                Retry
              </button>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="text-muted mt-2">Loading users...</p>
            </div>
          ) : (
            <>
              {/* Users Table */}
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-light">
                    <tr>
                      <th
                        role="button"
                        onClick={() => handleSort('id')}
                      >
                        ID <i className={`bi ${getSortIcon('id')}`}></i>
                      </th>

                      <th
                        role="button"
                        onClick={() => handleSort('first_name')}
                      >
                        Name <i className={`bi ${getSortIcon('first_name')}`}></i>
                      </th>

                      <th
                        role="button"
                        onClick={() => handleSort('email')}
                      >
                        Email <i className={`bi ${getSortIcon('email')}`}></i>
                      </th>

                      <th>Status</th>

                      <th
                        role="button"
                        onClick={() => handleSort('last_login_at')}
                      >
                        Last Login <i className={`bi ${getSortIcon('last_login_at')}`}></i>
                      </th>

                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-4 text-muted">
                          No users found.
                        </td>
                      </tr>
                    ) : (
                      users.map((user) => (
                        <tr key={user.id}>
                          <td>{user.id}</td>

                          <td>
                            <strong>
                              {user.first_name} {user.last_name}
                            </strong>
                          </td>

                          <td>{user.email}</td>

                          <td>
                            <span
                              className={`badge ${
                                user.active
                                  ? 'bg-success'
                                  : 'bg-secondary'
                              }`}
                            >
                              {user.active ? 'Active' : 'Inactive'}
                            </span>
                          </td>

                          <td>
                            {user.last_login_at
                              ? new Date(user.last_login_at).toLocaleString()
                              : 'Never'}
                          </td>

                          <td>
                            <button
                              className="btn btn-sm btn-outline-primary"
                              title="View user"
                              onClick={() => navigate(`/users/${user.id}`)}>
                              <i className="bi bi-eye"></i>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="d-flex justify-content-between align-items-center mt-3">
                <small className="text-muted">
                  Showing {users.length} of {pagination.total_records} users
                </small>

                <div className="btn-group">
                  <button
                    className="btn btn-outline-secondary btn-sm"
                    disabled={pagination.current_page <= 1}
                    onClick={() => handlePageChange(pagination.current_page - 1)}
                  >
                    Previous
                  </button>

                  <button className="btn btn-outline-secondary btn-sm" disabled>
                    Page {pagination.current_page} of {pagination.total_pages}
                  </button>

                  <button
                    className="btn btn-outline-secondary btn-sm"
                    disabled={pagination.current_page >= pagination.total_pages}
                    onClick={() => handlePageChange(pagination.current_page + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Users
