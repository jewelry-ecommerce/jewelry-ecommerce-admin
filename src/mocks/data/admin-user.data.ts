import type { AdminRoleCode, AdminUser } from "@/apis/auth/auth.interface";
import { buildThumbImage } from "@/utils/media/placeholder.util";

/**
 * DEMO-ONLY credentials.
 *
 * These accounts exist purely so the mock data source can exercise every branch of the role model
 * without a backend. They are not secrets, they are not reused anywhere else, and they must never be
 * carried into an environment that talks to a real identity provider — when `VITE_DATA_SOURCE=HTTP`
 * the login call goes to the backend and this fixture is ignored entirely.
 */
export type MockAdminAccount = AdminUser & {
  /** Plain-text demo password. Intentionally visible: there is nothing to protect in a fixture. */
  password: string;
};

const withRoleFields = (
  base: Omit<AdminUser, "roles" | "root" | "pagePermissions"> & { role: AdminRoleCode },
): Pick<AdminUser, "roles" | "root"> => ({
  roles: [base.role],
  root: base.role === "ROOT",
});

export const MOCK_ADMIN_ACCOUNTS: MockAdminAccount[] = [
  {
    id: "adm-owner",
    email: "admin@aurelia.test",
    password: "admin1234",
    displayName: "Aurelia Owner",
    role: "ROOT",
    ...withRoleFields({ id: "adm-owner", email: "admin@aurelia.test", displayName: "Aurelia Owner", role: "ROOT", avatar: null, jobTitle: "", lastLoginAt: null }),
    avatar: buildThumbImage("Aurelia Owner", "charcoal"),
    jobTitle: "Platform administrator",
    lastLoginAt: "2026-09-08T01:05:00.000Z",
  },
  {
    id: "adm-pim",
    email: "pim@aurelia.test",
    password: "pim1234",
    displayName: "Mai PIM",
    role: "PIM_MANAGER",
    ...withRoleFields({ id: "adm-pim", email: "pim@aurelia.test", displayName: "Mai PIM", role: "PIM_MANAGER", avatar: null, jobTitle: "", lastLoginAt: null }),
    avatar: buildThumbImage("Mai PIM", "gold"),
    jobTitle: "PIM lead",
    lastLoginAt: "2026-09-07T08:40:00.000Z",
  },
  {
    id: "adm-cms",
    email: "cms@aurelia.test",
    password: "cms1234",
    displayName: "An CMS",
    role: "CMS_MANAGER",
    ...withRoleFields({ id: "adm-cms", email: "cms@aurelia.test", displayName: "An CMS", role: "CMS_MANAGER", avatar: null, jobTitle: "", lastLoginAt: null }),
    avatar: buildThumbImage("An CMS", "blush"),
    jobTitle: "Content editor",
    lastLoginAt: "2026-09-07T09:10:00.000Z",
  },
  {
    id: "adm-promo",
    email: "promo@aurelia.test",
    password: "promo1234",
    displayName: "Lan Promotion",
    role: "PROMOTION_MANAGER",
    ...withRoleFields({ id: "adm-promo", email: "promo@aurelia.test", displayName: "Lan Promotion", role: "PROMOTION_MANAGER", avatar: null, jobTitle: "", lastLoginAt: null }),
    avatar: buildThumbImage("Lan Promotion", "gold"),
    jobTitle: "Promotion lead",
    lastLoginAt: "2026-09-07T10:00:00.000Z",
  },
  {
    id: "adm-oms",
    email: "oms@aurelia.test",
    password: "oms1234",
    displayName: "Khanh OMS",
    role: "OMS_MANAGER",
    ...withRoleFields({ id: "adm-oms", email: "oms@aurelia.test", displayName: "Khanh OMS", role: "OMS_MANAGER", avatar: null, jobTitle: "", lastLoginAt: null }),
    avatar: buildThumbImage("Khanh OMS", "sage"),
    jobTitle: "OMS supervisor",
    lastLoginAt: "2026-09-08T00:20:00.000Z",
  },
  {
    id: "adm-wms",
    email: "wms@aurelia.test",
    password: "wms1234",
    displayName: "Hung WMS",
    role: "WMS_MANAGER",
    ...withRoleFields({ id: "adm-wms", email: "wms@aurelia.test", displayName: "Hung WMS", role: "WMS_MANAGER", avatar: null, jobTitle: "", lastLoginAt: null }),
    avatar: buildThumbImage("Hung WMS", "sage"),
    jobTitle: "Warehouse lead",
    lastLoginAt: "2026-09-08T00:40:00.000Z",
  },
  {
    id: "adm-cs",
    email: "cs@aurelia.test",
    password: "cs1234",
    displayName: "Ha CS",
    role: "CS_MANAGER",
    ...withRoleFields({ id: "adm-cs", email: "cs@aurelia.test", displayName: "Ha CS", role: "CS_MANAGER", avatar: null, jobTitle: "", lastLoginAt: null }),
    avatar: buildThumbImage("Ha CS", "blush"),
    jobTitle: "Customer care",
    lastLoginAt: "2026-09-08T01:00:00.000Z",
  },
  {
    id: "adm-viewer",
    email: "viewer@aurelia.test",
    password: "viewer1234",
    displayName: "Linh Viewer",
    role: "VIEWER",
    ...withRoleFields({ id: "adm-viewer", email: "viewer@aurelia.test", displayName: "Linh Viewer", role: "VIEWER", avatar: null, jobTitle: "", lastLoginAt: null }),
    avatar: buildThumbImage("Linh Viewer", "blush"),
    jobTitle: "Business analyst",
    lastLoginAt: "2026-09-06T03:15:00.000Z",
  },
];

/** Hint rendered on the login screen so the demo is usable without reading the source. */
export const MOCK_ADMIN_CREDENTIAL_HINTS: { email: string; password: string; role: AdminRoleCode }[] = MOCK_ADMIN_ACCOUNTS.map(
  ({ email, password, role }) => ({ email, password, role }),
);

export const findAdminAccountByEmail = (email: string): MockAdminAccount | undefined =>
  MOCK_ADMIN_ACCOUNTS.find((account) => account.email.toLowerCase() === email.trim().toLowerCase());

export const toAdminUser = (account: MockAdminAccount): AdminUser => {
  const { id, email, displayName, role, roles, root, avatar, jobTitle, lastLoginAt } = account;
  return { id, email, displayName, role, roles, root, avatar, jobTitle, lastLoginAt };
};
