import * as yup from "yup";

import { ROLE_LABELS } from "@/permissions/role.constant";

export const PASSWORD_MIN_LENGTH = 8;

export type AccountStatus = "Active" | "Inactive";

export type AssignableRole = {
  value: string;
  label: string;
  description: string;
  rootOnly?: boolean;
};

export const ASSIGNABLE_ROLES: AssignableRole[] = [
  {
    value: "ADMIN",
    label: ROLE_LABELS.ADMIN,
    description: "Toàn quyền nghiệp vụ; được tạo user và gán module.",
    rootOnly: true,
  },
  {
    value: "PIM_MANAGER",
    label: ROLE_LABELS.PIM_MANAGER,
    description: "Sản phẩm, danh mục, thuộc tính, đánh giá.",
  },
  {
    value: "CMS_MANAGER",
    label: ROLE_LABELS.CMS_MANAGER,
    description: "Trang nội dung, điều hướng, banner, badge.",
  },
  {
    value: "PROMOTION_MANAGER",
    label: ROLE_LABELS.PROMOTION_MANAGER,
    description: "Chiến dịch khuyến mãi, voucher.",
  },
  {
    value: "OMS_MANAGER",
    label: ROLE_LABELS.OMS_MANAGER,
    description: "Đơn hàng, đổi trả, khách hàng, dashboard.",
  },
  {
    value: "WMS_MANAGER",
    label: ROLE_LABELS.WMS_MANAGER,
    description: "Tồn kho, điều chỉnh, lịch sử xuất nhập.",
  },
  {
    value: "CS_MANAGER",
    label: ROLE_LABELS.CS_MANAGER,
    description: "Yêu cầu khách: có hàng lại, hỗ trợ đơn, newsletter.",
  },
];

export const roleLabel = (role: string): string =>
  (ROLE_LABELS as Record<string, string>)[role] ?? ASSIGNABLE_ROLES.find((item) => item.value === role)?.label ?? role;

export const formatUserRoles = (roles: string[] | undefined): string =>
  (roles ?? [])
    .filter((role) => role !== "ROOT")
    .map(roleLabel)
    .join(", ") || "—";

export const statusFromEnabled = (enabled: boolean): AccountStatus => (enabled ? "Active" : "Inactive");
export const enabledFromStatus = (status: AccountStatus): boolean => status === "Active";

export const filterAssignableRoles = (isRoot: boolean): AssignableRole[] =>
  ASSIGNABLE_ROLES.filter((role) => (role.rootOnly ? isRoot : true));

export type UserCreateFormValues = {
  fullName: string;
  phone: string;
  email: string;
  password: string;
  roles: string[];
  status: AccountStatus;
};

export type UserEditFormValues = {
  fullName: string;
  email: string;
  roles: string[];
  status: AccountStatus;
};

export type ChangePasswordFormValues = {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
};

export const emptyUserCreateForm = (): UserCreateFormValues => ({
  fullName: "",
  phone: "",
  email: "",
  password: "",
  roles: [],
  status: "Active",
});

export const userCreateFormSchema: yup.ObjectSchema<UserCreateFormValues> = yup.object({
  fullName: yup.string().trim().required("Vui lòng nhập họ tên."),
  phone: yup
    .string()
    .trim()
    .required("Vui lòng nhập số điện thoại.")
    .matches(/^0[0-9]{9}$/, "Số điện thoại không hợp lệ."),
  email: yup.string().trim().required("Vui lòng nhập email.").email("Email không hợp lệ."),
  password: yup
    .string()
    .required("Vui lòng nhập mật khẩu.")
    .min(PASSWORD_MIN_LENGTH, `Mật khẩu phải có ít nhất ${PASSWORD_MIN_LENGTH} ký tự.`),
  roles: yup.array().of(yup.string().required()).min(1, "Phải chọn ít nhất 1 quyền/module.").required(),
  status: yup.mixed<AccountStatus>().oneOf(["Active", "Inactive"]).required(),
});

export const userEditFormSchema: yup.ObjectSchema<UserEditFormValues> = yup.object({
  fullName: yup.string().trim().required("Vui lòng nhập họ tên."),
  email: yup.string().trim().required("Vui lòng nhập email.").email("Email không hợp lệ."),
  roles: yup.array().of(yup.string().required()).min(1, "Phải chọn ít nhất 1 quyền/module.").required(),
  status: yup.mixed<AccountStatus>().oneOf(["Active", "Inactive"]).required(),
});

export const changePasswordFormSchema: yup.ObjectSchema<ChangePasswordFormValues> = yup.object({
  currentPassword: yup.string().required("Vui lòng nhập mật khẩu hiện tại."),
  newPassword: yup
    .string()
    .required("Vui lòng nhập mật khẩu mới.")
    .min(PASSWORD_MIN_LENGTH, `Mật khẩu phải có ít nhất ${PASSWORD_MIN_LENGTH} ký tự.`)
    .test("password-changed", "Mật khẩu mới phải khác mật khẩu hiện tại.", function (value) {
      return !value || value !== this.parent.currentPassword;
    }),
  confirmNewPassword: yup
    .string()
    .required("Vui lòng nhập lại mật khẩu mới.")
    .oneOf([yup.ref("newPassword")], "Mật khẩu không khớp."),
});
