import { AddRounded } from "@mui/icons-material";
import { IconButton, Stack, Typography } from "@mui/material";
import { Edit02, Trash01 } from "@untitledui/icons";
import { Fragment, useCallback, useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import useSWR from "swr";

import {
  deleteAccessUser,
  listAccessUsers,
  type AdminAccessUser,
} from "@/apis/java/java-page-permission.api";
import { TagCommonComponent } from "@/trading-ui/components/tag";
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
import { useAppSelector } from "@/redux/store.redux";
import { getUserPermissionEditPath, ROUTE_PATH } from "@/router/route.path";
import { STYLE } from "@/theme/design-tokens";
import { getErrorMessage } from "@/trading-ui/common/utils";

import { ASSIGNABLE_ROLES, formatUserRoles } from "./permission.constant";

const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

const UserPagePermissionsPage = () => {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const me = useAppSelector((state) => state.auth.user);
  const isRoot = Boolean(me?.root || me?.roles?.includes("ROOT"));
  const isAdmin = Boolean(me?.roles?.includes("ADMIN"));
  const canManageUsers = isRoot || isAdmin;

  const usersSwr = useSWR(canManageUsers ? "admin/users" : null, listAccessUsers, { revalidateOnFocus: false });

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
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

  const toolbarActions = useMemo<DataTableToolbarAction[]>(
    () => [
      {
        key: "add",
        label: "Tạo tài khoản",
        variant: "primary",
        icon: <AddRounded sx={{ fontSize: 18 }} />,
        onClick: () => navigate(ROUTE_PATH.USER_PERMISSION_CREATE),
      },
    ],
    [navigate],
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
        renderCell: (row) => <TagCommonComponent border content={row.enabled ? "Active" : "Inactive"} />,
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
              <TooltipOnHoverComponent content={manageable ? "Sửa tài khoản" : "Không thể sửa"}>
                <span>
                  <IconButton
                    size="small"
                    disabled={!manageable}
                    onClick={() => navigate(getUserPermissionEditPath(row.id))}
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
    [canManageTarget, navigate],
  );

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
                    loading={Boolean(usersSwr.data) && usersSwr.isValidating}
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
