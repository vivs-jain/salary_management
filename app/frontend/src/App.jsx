
import React from 'react'

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom'

import { AuthProvider } from './contexts/AuthContext'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'

import ProtectedRoute from './routes/ProtectedRoute'
import GuestRoute from './routes/GuestRoute'

import AppLayout from './layouts/AppLayout'

import Users from './pages/Users'
import AddUser from './pages/AddUser'
import UserDetails from './pages/UserDetails'
import EditUser from './pages/EditUser'


function App() {
  return (
    <BrowserRouter>

      <AuthProvider>

        <Routes>

          <Route
            path="/login"
            element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            }
          />

          <Route element={<ProtectedRoute />}>

            <Route element={<AppLayout />}>

              <Route path="/users/new" element={<AddUser />} />

              <Route path="/users/:id" element={<UserDetails />} />

              <Route path="/users/:id/edit" element={<EditUser /> } />

              <Route path="/dashboard" element={<Dashboard />} />

              <Route path="/users" element={<Users />} />

              <Route path="/roles" element={<div>Role Management - Coming Soon</div>} />

            </Route>

          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />

        </Routes>

      </AuthProvider>

    </BrowserRouter>
  )
}

export default App
