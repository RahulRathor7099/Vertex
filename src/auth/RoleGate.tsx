import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import type { Role } from '../types';

interface RoleGateProps {
  children: React.ReactNode;
  allowedRoles: Role[];
  redirectTo?: string;
}

export const RoleGate: React.FC<RoleGateProps> = ({ 
  children, 
  allowedRoles, 
  redirectTo = '/products' 
}) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    // Redirect to products by default if the role isn't authorized
    return <Navigate to={redirectTo} replace />;
  }

  return <>{children}</>;
};
