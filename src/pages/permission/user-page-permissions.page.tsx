import { AddRounded, Visibility, VisibilityOff } from "@mui/icons-material";
import {
  Box,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  FormGroup,
  FormHelperText,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Edit02, Trash01 } from "@untitledui/icons";
import { Fragment, useCallback, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import useSWR from "swr";

import {
  assignAccessUserRoles,
  createAccessUser,
  deleteAccessUser,
  listAccessUsers,
  updateAccessUser,
  type AdminAccessUser,
} from "@/apis/java/java-page-permission.api";
import { TagCommonComponent } from "@/trading-ui/components/tag";
import { HighlightStatusToggle } from "@/trading-ui/components/switch/highlight-status-toggle.component";
import { CustomButton } from "@/components/button/custom-button.component";
import {
  DataTable,
  DataTableContentCard,
  DataTableFilterCard,
  DataTablePagination,
  DataTableToolbar,
  type DataTableColumn,
  type DataTableToolbarAction,
} from "@/components/data-table";
import { DialogConfirmComponent } from "@/components/dialog/dialog-confirm.component";
import { EmptyComponent } from "@/components/empty/empty.component";
import { LoadingComponent } from "@/components/loading/loading.component";
import { TooltipOnHoverComponent } from "@/components/tooltip/tooltip-on-hover.component";
import { WrapperComponent } from "@/components/wrapper/wrapper.component";
import { TYPOGRAPHY_STYLES } from "@/common/constant/typography.constant";
import { SnackbarType, useSnackbar } from "@/hooks/use-snackbar.hook";
import { ROLE_LABELS } from "@/permissions/role.constant";
import { useAppSelector } from "@/redux/store.redux";
import { ROUTE_PATH } from "@/router/route.path";
import { STYLE } from "@/theme/design-tokens";
import { getErrorMessage } from "@/trading-ui/common/utils";

type AssignableRole = {
  value: string;
  label: string;
  description: string;
  rootOnly?: boolean;
};

const ASSIGNABLE_ROLES: AssignableRole[] = [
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

const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

const roleLabel = (role: string): string =>
  (ROLE_LABELS as Record<string, string>)[role] ?? ASSIGNABLE_ROLES.find((item) => item.value === role)?.label ?? role;

const formatUserRoles = (roles: string[] | undefined): string =>
  (roles ?? [])
    .filter((role) => role !== "ROOT")
    .map(roleLabel)
    .join(", ") || "—";

type AccountStatus = "Active" | "Inactive";

const statusFromEnabled = (enabled: boolean): AccountStatus => (enabled ? "Active" : "Inactive");
const enabledFromStatus = (status: AccountStatus): boolean => status === "Active";

const emptyCreateForm = () => ({
  fullName: "",
  phone: "",
  email: "",
  password: "",
  roles: [] as string[],
  status: "Active" as AccountStatus,
});

const UserPagePermissionsPage = () => {
  const { showSnackbar } = useSnackbar();
  const me = useAppSelector((state) => state.auth.user);
  const isRoot = Boolean(me?.root || me?.roles?.includes("ROOT"));
  const isAdmin = Boolean(me?.roles?.includes("ADMIN"));
  const canManageUsers = isRoot || isAdmin;

  const usersSwr = useSWR(canManageUsers ? "admin/users" : null, listAccessUsers, { revalidateOnFocus: false });

  const assignableRoles = useMemo(
    () => ASSIGNABLE_ROLES.filter((role) => (role.rootOnly ? isRoot : true)),
    [isRoot],
  );

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState(emptyCreateForm);
  const [creating, setCreating] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [editUser, setEditUser] = useState<AdminAccessUser | null>(null);
  const [editRoles, setEditRoles] = useState<string[]>([]);
  const [editStatus, setEditStatus] = useState<AccountStatus>("Active");
  const [savingRoles, setSavingRoles] = useState(false);

  const [deleteUser, setDeleteUser] = useState<AdminAccessUser | null>(null);
  const [deleting, setDeleting] = useState(false);

  const canManageTarget = useCallback(
    (user: AdminAccessUser): boolean => {
      const roles = user.roles ?? [];
      if (roles.includes("ROOT")) return false;
      if (String(user.id) === me?.id) return false;
      if (roles.includes("ADMIN") && !isRoot) return false;
      return true;
    },
    [isRoot, me?.id],
  );

  const staffUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return (usersSwr.data ?? [])
      .filter((user) => {
        const roles = user.roles ?? [];
        if (roles.includes("ROOT")) return false;
        if (!roles.some((role) => role === "ADMIN" || ASSIGNABLE_ROLES.some((item) => item.value === role))) {
          return false;
        }
        if (!keyword) return true;
        const haystack = `${user.fullName} ${user.phone} ${user.email ?? ""} ${formatUserRoles(roles)}`.toLowerCase();
        return haystack.includes(keyword);
      })
      .sort((a, b) => a.id - b.id);
  }, [search, usersSwr.data]);

  const pagedRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return staffUsers.slice(start, start + pageSize);
  }, [page, pageSize, staffUsers]);

  const toggleRole = (roles: string[], value: string, checked: boolean): string[] => {
    if (checked) return roles.includes(value) ? roles : [...roles, value];
    return roles.filter((role) => role !== value);
  };

  const toolbarActions = useMemo<DataTableToolbarAction[]>(
    () => [
      {
        key: "add",
        label: "Tạo tài khoản",
        variant: "primary",
        icon: <AddRounded sx={{ fontSize: 18 }} />,
        onClick: () => {
          setCreateForm(emptyCreateForm());
          setShowPassword(false);
          setCreateOpen(true);
        },
      },
    ],
    [],
  );

  const columns = useMemo<DataTableColumn<AdminAccessUser>[]>(
    () => [
      {
        id: "fullName",
        label: "Họ tên",
        minWidth: 180,
        renderCell: (row) => (
          <Typography sx={{ ...TYPOGRAPHY_STYLES.base.medium, color: "#111827" }}>{row.fullName}</Typography>
        ),
      },
      {
        id: "phone",
        label: "Số điện thoại",
        width: 140,
        renderCell: (row) => (
          <Typography sx={{ ...TYPOGRAPHY_STYLES.sm.regular, color: "#374151" }}>{row.phone}</Typography>
        ),
      },
      {
        id: "email",
        label: "Email",
        minWidth: 200,
        renderCell: (row) => (
          <Typography sx={{ ...TYPOGRAPHY_STYLES.sm.regular, color: "#374151" }}>{row.email || "—"}</Typography>
        ),
      },
      {
        id: "roles",
        label: "Quyền / module",
        minWidth: 260,
        renderCell: (row) => (
          <Typography sx={{ ...TYPOGRAPHY_STYLES.sm.regular, color: "#111827" }}>{formatUserRoles(row.roles)}</Typography>
        ),
      },
      {
        id: "status",
        label: "Trạng thái",
        width: 120,
        renderCell: (row) => (
          <TagCommonComponent border content={row.enabled ? "Active" : "Inactive"} />
        ),
      },
      {
        id: "actions",
        label: "",
        width: 110,
        align: "center",
        sticky: "right",
        renderCell: (row) => {
          const manageable = canManageTarget(row);
          return (
            <Stack direction="row" alignItems="center" justifyContent="center" sx={{ gap: 1.5 }}>
              <TooltipOnHoverComponent content={manageable ? "Sửa quyền" : "Không thể sửa"}>
                <span>
                  <IconButton
                    size="small"
                    disabled={!manageable}
                    onClick={() => {
                      setEditUser(row);
                      setEditRoles((row.roles ?? []).filter((role) => role !== "ROOT"));
                      setEditStatus(statusFromEnabled(row.enabled));
                    }}
                    sx={{ color: "#374151" }}
                  >
                    <Edit02 size={18} />
                  </IconButton>
                </span>
              </TooltipOnHoverComponent>
              <TooltipOnHoverComponent content={manageable ? "Xóa tài khoản" : "Không thể xóa"}>
                <span>
                  <IconButton
                    size="small"
                    disabled={!manageable}
                    onClick={() => setDeleteUser(row)}
                    sx={{ color: "#374151" }}
                  >
                    <Trash01 size={18} />
                  </IconButton>
                </span>
              </TooltipOnHoverComponent>
            </Stack>
          );
        },
      },
    ],
    [canManageTarget],
  );

  const closeCreate = () => {
    if (creating) return;
    setCreateOpen(false);
    setShowPassword(false);
  };

  const handleCreate = async () => {
    const fullName = createForm.fullName.trim();
    const phone = createForm.phone.trim();
    const email = createForm.email.trim();
    if (!fullName) {
      showSnackbar({ type: SnackbarType.WARNING, message: "Vui lòng nhập họ tên." });
      return;
    }
    if (!phone) {
      showSnackbar({ type: SnackbarType.WARNING, message: "Vui lòng nhập số điện thoại." });
      return;
    }
    if (!email) {
      showSnackbar({ type: SnackbarType.WARNING, message: "Vui lòng nhập email." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showSnackbar({ type: SnackbarType.WARNING, message: "Email không hợp lệ." });
      return;
    }
    if (createForm.password.length < 8) {
      showSnackbar({ type: SnackbarType.WARNING, message: "Mật khẩu phải có ít nhất 8 ký tự." });
      return;
    }
    if (createForm.roles.length === 0) {
      showSnackbar({ type: SnackbarType.WARNING, message: "Phải chọn ít nhất 1 quyền/module." });
      return;
    }

    setCreating(true);
    try {
      await createAccessUser({
        fullName,
        phone,
        email,
        password: createForm.password,
        roles: createForm.roles,
        enabled: enabledFromStatus(createForm.status),
      });
      showSnackbar({ type: SnackbarType.SUCCESS, message: "Đã tạo tài khoản." });
      setCreateOpen(false);
      setCreateForm(emptyCreateForm());
      await usersSwr.mutate();
    } catch (error) {
      showSnackbar({ type: SnackbarType.ERROR, message: getErrorMessage(error) });
    } finally {
      setCreating(false);
    }
  };

  const handleSaveRoles = async () => {
    if (!editUser) return;
    if (editRoles.length === 0) {
      showSnackbar({ type: SnackbarType.WARNING, message: "Phải chọn ít nhất 1 quyền/module." });
      return;
    }
    setSavingRoles(true);
    try {
      await Promise.all([
        assignAccessUserRoles(editUser.id, editRoles),
        updateAccessUser(editUser.id, { enabled: enabledFromStatus(editStatus) }),
      ]);
      showSnackbar({ type: SnackbarType.SUCCESS, message: "Đã cập nhật quyền và trạng thái." });
      setEditUser(null);
      await usersSwr.mutate();
    } catch (error) {
      showSnackbar({ type: SnackbarType.ERROR, message: getErrorMessage(error) });
    } finally {
      setSavingRoles(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteUser) return;
    setDeleting(true);
    try {
      await deleteAccessUser(deleteUser.id);
      showSnackbar({ type: SnackbarType.SUCCESS, message: "Đã xóa tài khoản." });
      setDeleteUser(null);
      await usersSwr.mutate();
    } catch (error) {
      showSnackbar({ type: SnackbarType.ERROR, message: getErrorMessage(error) });
    } finally {
      setDeleting(false);
    }
  };

  const renderStatusToggle = (value: AccountStatus, onChange: (next: AccountStatus) => void, disabled?: boolean) => (
    <HighlightStatusToggle
      label="Trạng thái tài khoản"
      checked={enabledFromStatus(value)}
      disabled={disabled}
      activeLabel="Active"
      inactiveLabel="Inactive"
      onCheckedChange={(checked) => onChange(checked ? "Active" : "Inactive")}
    />
  );

  const renderRolePicker = (selected: string[], onChange: (next: string[]) => void, disabled?: boolean) => (
    <Box sx={{ border: "1px solid #E5E7EB", borderRadius: 2, p: 1.5 }}>
      <Typography sx={{ ...TYPOGRAPHY_STYLES.sm.semiBold, mb: 1, color: "#101828" }}>
        Quyền / module <Typography component="span" color="error">*</Typography>
      </Typography>
      <FormGroup>
        {assignableRoles.map((role) => (
          <FormControlLabel
            key={role.value}
            control={
              <Checkbox
                checked={selected.includes(role.value)}
                disabled={disabled}
                onChange={(_, checked) => onChange(toggleRole(selected, role.value, checked))}
              />
            }
            label={
              <Box>
                <Typography sx={{ ...TYPOGRAPHY_STYLES.sm.medium, color: "#111827" }}>{role.label}</Typography>
                <Typography sx={{ ...TYPOGRAPHY_STYLES.xs.regular, color: "#667085" }}>{role.description}</Typography>
              </Box>
            }
            sx={{ alignItems: "flex-start", mb: 0.5 }}
          />
        ))}
      </FormGroup>
      <FormHelperText sx={{ mx: 0 }}>
        Có thể chọn nhiều module. Bắt buộc ít nhất 1 quyền.
        {isRoot ? " ROOT có thể tạo thêm Quản trị viên vận hành." : " Chỉ gán được module nghiệp vụ."}
      </FormHelperText>
    </Box>
  );

  if (!canManageUsers) return <Navigate to={ROUTE_PATH.NO_ACCESS} replace />;

  return (
    <Fragment>
      <Stack sx={{ height: `calc(100vh - ${STYLE.HEIGHT_HEADER}px)`, boxSizing: "border-box", minHeight: 0 }}>
        <WrapperComponent
          label="Phân quyền người dùng"
          description="Tạo tài khoản, gán một hoặc nhiều module nghiệp vụ, sửa quyền hoặc xóa tài khoản."
        >
          <Stack sx={{ flex: 1, minHeight: 0, width: "100%", gap: 2 }}>
            <DataTableFilterCard>
              <DataTableToolbar
                embedded
                searchValue={search}
                onSearchChange={(value) => {
                  setSearch(value);
                  setPage(1);
                }}
                searchPlaceholder="Tìm theo tên, SĐT, email hoặc quyền..."
                actions={toolbarActions}
              />
            </DataTableFilterCard>

            {usersSwr.isLoading && !usersSwr.data ? (
              <LoadingComponent />
            ) : staffUsers.length === 0 ? (
              <EmptyComponent title="Chưa có tài khoản nhân viên" description="Bấm Tạo tài khoản để thêm người dùng đầu tiên." />
            ) : (
              <Stack sx={{ flex: 1, minHeight: 0, width: "100%" }}>
                <DataTableContentCard>
                  <DataTable
                    columns={columns}
                    rows={pagedRows}
                    getRowId={(row) => row.id}
                    containerSx={{ flex: 1, minHeight: 0, height: "100%" }}
                  />
                </DataTableContentCard>
                <DataTablePagination
                  page={page}
                  pageSize={pageSize}
                  totalItems={staffUsers.length}
                  pageSizeOptions={[...PAGE_SIZE_OPTIONS]}
                  itemLabel="tài khoản"
                  onPageChange={setPage}
                  onPageSizeChange={(take) => {
                    setPageSize(take);
                    setPage(1);
                  }}
                />
              </Stack>
            )}
          </Stack>
        </WrapperComponent>
      </Stack>

      <Dialog open={createOpen} onClose={closeCreate} fullWidth maxWidth="sm">
        <DialogTitle>Tạo tài khoản nhân viên</DialogTitle>
        <DialogContent>
          <Stack gap={2} sx={{ pt: 1 }}>
            <TextField
              required
              label="Họ tên"
              value={createForm.fullName}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, fullName: e.target.value }))}
              disabled={creating}
            />
            <TextField
              required
              label="Số điện thoại"
              value={createForm.phone}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, phone: e.target.value }))}
              disabled={creating}
              helperText="Dùng để đăng nhập hệ thống."
            />
            <TextField
              required
              label="Email"
              type="email"
              value={createForm.email}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, email: e.target.value }))}
              disabled={creating}
            />
            <TextField
              required
              label="Mật khẩu"
              type={showPassword ? "text" : "password"}
              value={createForm.password}
              onChange={(e) => setCreateForm((prev) => ({ ...prev, password: e.target.value }))}
              disabled={creating}
              helperText="Tối thiểu 8 ký tự."
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                      edge="end"
                      onClick={() => setShowPassword((prev) => !prev)}
                      disabled={creating}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            {renderStatusToggle(
              createForm.status,
              (status) => setCreateForm((prev) => ({ ...prev, status })),
              creating,
            )}
            {renderRolePicker(
              createForm.roles,
              (roles) => setCreateForm((prev) => ({ ...prev, roles })),
              creating,
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <CustomButton variant="outline" fullWidth={false} disabled={creating} onClick={closeCreate}>
            Hủy
          </CustomButton>
          <CustomButton variant="primary" fullWidth={false} disabled={creating} onClick={() => void handleCreate()}>
            {creating ? "Đang tạo…" : "Tạo tài khoản"}
          </CustomButton>
        </DialogActions>
      </Dialog>

      <Dialog open={Boolean(editUser)} onClose={() => (!savingRoles ? setEditUser(null) : undefined)} fullWidth maxWidth="sm">
        <DialogTitle>Sửa quyền — {editUser?.fullName}</DialogTitle>
        <DialogContent>
          <Stack gap={2} sx={{ pt: 1 }}>
            <Typography sx={{ ...TYPOGRAPHY_STYLES.sm.regular, color: "#667085" }}>
              {editUser?.phone}
              {editUser?.email ? ` · ${editUser.email}` : ""}
            </Typography>
            {renderStatusToggle(editStatus, setEditStatus, savingRoles)}
            {renderRolePicker(editRoles, setEditRoles, savingRoles)}
          </Stack>
        </DialogContent>
        <DialogActions>
          <CustomButton variant="outline" fullWidth={false} disabled={savingRoles} onClick={() => setEditUser(null)}>
            Hủy
          </CustomButton>
          <CustomButton variant="primary" fullWidth={false} disabled={savingRoles} onClick={() => void handleSaveRoles()}>
            {savingRoles ? "Đang lưu…" : "Lưu quyền"}
          </CustomButton>
        </DialogActions>
      </Dialog>

      <DialogConfirmComponent
        open={Boolean(deleteUser)}
        title="Xóa tài khoản?"
        highlight={{
          tone: "danger",
          title: deleteUser ? `${deleteUser.fullName} (${deleteUser.phone})` : "",
          description: "Tài khoản sẽ bị xoá mềm và không đăng nhập được nữa.",
        }}
        cancelLabel="Quay lại"
        confirmLabel="Xóa"
        onCancel={() => setDeleteUser(null)}
        onConfirm={() => void handleDelete()}
        loading={deleting}
      />
    </Fragment>
  );
};

export default UserPagePermissionsPage;
