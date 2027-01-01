
const API_BASE_URL = '/api/v1'

export async function getUsers({
  page = 1,
  perPage = 25,
  search = '',
  active = '',
  sort = 'created_at',
  direction = 'desc'
} = {}) {
  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
    sort,
    direction
  })

  if (search.trim()) {
    params.set('search', search.trim())
  }

  if (active !== '') {
    params.set('active', active)
  }

  const response = await fetch(
    `${API_BASE_URL}/users?${params.toString()}`,
    {
      method: 'GET',
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json'
      }
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || 'Unable to fetch users')
  }

  return data
}


export async function createUser(userData) {
  const csrfToken = document.querySelector(
    'meta[name="csrf-token"]'
  )?.content

  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json'
  }

  if (csrfToken) {
    headers['X-CSRF-Token'] = csrfToken
  }

  const response = await fetch(`${API_BASE_URL}/users`, {
    method: 'POST',
    credentials: 'same-origin',
    headers,
    body: JSON.stringify({
      user: userData
    })
  })
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || 'Unable to create user')
  }

  return data
}



export async function getUser(userId) {
  const response = await fetch(
    `${API_BASE_URL}/users/${userId}`,
    {
      method: 'GET',
      credentials: 'same-origin',
      headers: {
        Accept: 'application/json'
      }
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || 'Unable to fetch user details')
  }

  return data
}


export async function updateUser(userId, userData) {
  const csrfToken = document.querySelector(
    'meta[name="csrf-token"]'
  )?.content

  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json'
  }

  if (csrfToken) {
    headers['X-CSRF-Token'] = csrfToken
  }

  const response = await fetch(
    `${API_BASE_URL}/users/${userId}`,
    {
      method: 'PATCH',
      credentials: 'same-origin',
      headers,
      body: JSON.stringify({
        user: userData
      })
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || 'Unable to update user')
  }

  return data
}

