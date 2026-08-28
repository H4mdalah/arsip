'use client';

import { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';

interface PermissionGateProps {
  children: ReactNode;
  allowedRoles?: ('admin' | 'department_head' | 'staff')[];
  fallback?: ReactNode;
}

export default function PermissionGate({
  children,
  allowedRoles = ['admin'],
  fallback = null,
}: PermissionGateProps) {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (!user) return <>{fallback}</>;

  const hasPermission = allowedRoles.includes(user.role as any);

  if (!hasPermission) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
