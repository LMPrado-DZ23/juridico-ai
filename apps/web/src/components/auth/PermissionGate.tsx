import * as React from "react";
import { useAuth } from "@/hooks/use-auth";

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
  if (isAdmin) return <>{children}</>;
  // SECURITY: empty permissions means no access — do NOT grant fallthrough.

  const requiredPermissions = Array.isArray(permission) ? permission : [permission];

  const hasPermission = requireAll
    ? requiredPermissions.every((p) => permissions.includes(p))
    : requiredPermissions.some((p) => permissions.includes(p));

  if (!hasPermission) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
