import { UserRole } from "@/types/auth";

export interface PermissionRequirement {
  roles?: UserRole[];
  permissions?: string[];
}

export const authGuard = {
  hasRole(userRole: UserRole | undefined, requiredRoles: UserRole[]): boolean {
    if (!userRole) return false;
    return requiredRoles.includes(userRole);
  },

  // Preparation for future granular permissions
  hasPermission(userPermissions: string[], requiredPermission: string): boolean {
    return userPermissions.includes(requiredPermission);
  },
};
