import * as React from "react";
import { useAuth } from "@/hooks/use-auth";
import { hasRequiredPermission } from "@/lib/permission-access";

interface PermissionGateProps {
  permission: string | string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
  loadingFallback?: React.ReactNode;
  errorFallback?: React.ReactNode;
  unauthenticatedFallback?: React.ReactNode;
  requireAuthenticated?: boolean;
  requireAll?: boolean;
}

export function PermissionGate({
  permission,
  children,
  fallback = null,
  loadingFallback = null,
  errorFallback,
  unauthenticatedFallback,
  requireAuthenticated = false,
  requireAll = false,
}: PermissionGateProps) {
  const { permissions, isAdmin, loading, isAuthenticated, hasProfileError } = useAuth();

  if (loading) return <>{loadingFallback}</>;
  if (hasProfileError) return <>{errorFallback ?? fallback}</>;
  if (requireAuthenticated && !isAuthenticated) return <>{unauthenticatedFallback ?? fallback}</>;
  const hasPermission = hasRequiredPermission(permissions, isAdmin, permission, requireAll);

  if (!hasPermission) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
