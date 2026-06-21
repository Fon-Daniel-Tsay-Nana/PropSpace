import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  // Show a spinner while checking the backend (prevents flash of redirect)
  if (loading) {
    return <LoadingSpinner />;
  }

  // Not logged in -> kick them out to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Authenticated -> render the child routes natively
  return <Outlet />;
};

export default ProtectedRoute;
