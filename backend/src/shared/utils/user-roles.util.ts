import { User } from '@prisma/client';

export interface UserWithRoles extends User {
  userRoles?: {
    role: {
      name: string;
    };
  }[];
}

export function hasRole(user: UserWithRoles, roleName: string): boolean {
  return user.userRoles?.some(userRole => userRole.role.name === roleName) ?? false;
}

export function hasAnyRole(user: UserWithRoles, roleNames: string[]): boolean {
  return roleNames.some(roleName => hasRole(user, roleName));
}

export function getUserRoles(user: UserWithRoles): string[] {
  return user.userRoles?.map(userRole => userRole.role.name) ?? [];
}