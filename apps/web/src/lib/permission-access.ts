export function hasRequiredPermission(
  permissions: readonly (string | null | undefined)[],
  isAdmin: boolean,
  required: string | string[],
  requireAll = false,
): boolean {
  if (isAdmin) return true;
  const requiredPermissions = Array.isArray(required) ? required : [required];
  return requireAll
    ? requiredPermissions.every((permission) => permissions.includes(permission))
    : requiredPermissions.some((permission) => permissions.includes(permission));
}
