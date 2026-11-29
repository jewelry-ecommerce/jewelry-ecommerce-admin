import { backendRequest } from '../backend-request';
import type { PagePermissionGrant } from '../auth/auth.interface';

export type PermissionPageCatalogItem = {
  code: string;
  label: string;
  menuCode: string;
  tabCode: string;
};

export type AdminAccessUser = {
  id: number;
  phone: string;
  email: string | null;
  fullName: string;
  enabled: boolean;
  roles: string[];
};

export const listPermissionPages = () =>
  backendRequest<PermissionPageCatalogItem[]>('admin/permission-pages', 'GET');

export const listAccessUsers = () => backendRequest<AdminAccessUser[]>('admin/users', 'GET');

export const getAccessUser = (userId: string | number) =>
  backendRequest<AdminAccessUser>(`admin/users/${userId}`, 'GET');

export const getUserPagePermissions = (userId: string | number) =>
  backendRequest<PagePermissionGrant[]>(`admin/users/${userId}/page-permissions`, 'GET');

export const putUserPagePermissions = (userId: string | number, items: PagePermissionGrant[]) =>
  backendRequest<PagePermissionGrant[]>(`admin/users/${userId}/page-permissions`, 'PUT', {
    items: items.map((item) => ({
      pageCode: item.pageCode,
      view: item.view,
      edit: item.edit,
      delete: item.delete,
    })),
  });

export type AdminUserCreatePayload = {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  roles: string[];
  /** Active=true / Inactive=false */
  enabled?: boolean;
};

export type AdminUserUpdatePayload = {
  fullName?: string;
  email?: string;
  enabled?: boolean;
};

export const createAccessUser = (payload: AdminUserCreatePayload) =>
  backendRequest<AdminAccessUser>('admin/users', 'POST', payload);

export const updateAccessUser = (userId: string | number, payload: AdminUserUpdatePayload) =>
  backendRequest<AdminAccessUser>(`admin/users/${userId}`, 'PATCH', payload);

export const assignAccessUserRoles = (userId: string | number, roles: string[]) =>
  backendRequest<AdminAccessUser>(`admin/users/${userId}/roles`, 'PUT', { roles });

export const deleteAccessUser = (userId: string | number) =>
  backendRequest<void>(`admin/users/${userId}`, 'DELETE');
