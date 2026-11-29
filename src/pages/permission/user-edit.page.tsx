import { Stack, Typography } from "@mui/material";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import useSWR from "swr";

import {
  assignAccessUserRoles,
  getAccessUser,
  updateAccessUser,
  type AdminAccessUser,
} from "@/apis/java/java-page-permission.api";
import { TYPOGRAPHY_STYLES } from "@/common/constant/typography.constant";
import { MultiSelectInput, TextInput } from "@/components/form";
import { LoadingComponent } from "@/components/loading/loading.component";
import { FormPageHeader } from "@/components/page-header/form-page-header.component";
import { SnackbarType, useSnackbar } from "@/hooks/use-snackbar.hook";
import { useAppSelector } from "@/redux/store.redux";
import { ROUTE_PATH } from "@/router/route.path";
import { STYLE } from "@/theme/design-tokens";
import { HighlightStatusToggle } from "@/trading-ui/components/switch/highlight-status-toggle.component";
import { getErrorMessage } from "@/trading-ui/common/utils";

import {
  enabledFromStatus,
  filterAssignableRoles,
  statusFromEnabled,
  userEditFormSchema,
  type AccountStatus,
  type UserEditFormValues,
} from "./permission.constant";

const canManageTarget = (user: AdminAccessUser, meId: string | undefined, isRoot: boolean): boolean => {
  const roles = user.roles ?? [];
  if (roles.includes("ROOT")) return false;
  if (String(user.id) === meId) return false;
  if (roles.includes("ADMIN") && !isRoot) return false;
  return true;
};

const UserEditPage = () => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const me = useAppSelector((state) => state.auth.user);
  const isRoot = Boolean(me?.root || me?.roles?.includes("ROOT"));
  const isAdmin = Boolean(me?.roles?.includes("ADMIN"));
  const canManageUsers = isRoot || isAdmin;
  const [loading, setLoading] = useState(false);

  const userSwr = useSWR(canManageUsers && userId ? `admin/users/${userId}` : null, () => getAccessUser(userId!), {
    revalidateOnFocus: false,
  });

  const assignableRoles = useMemo(() => filterAssignableRoles(isRoot), [isRoot]);
  const roleOptions = useMemo(
    () => assignableRoles.map((role) => ({ value: role.value, label: role.label })),
    [assignableRoles],
  );

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UserEditFormValues>({
    resolver: yupResolver(userEditFormSchema),
    defaultValues: { fullName: "", email: "", roles: [], status: "Active" },
  });

  const status = watch("status");

  useEffect(() => {
    const user = userSwr.data;
    if (!user) return;
    reset({
      fullName: user.fullName,
      email: user.email ?? "",
      roles: (user.roles ?? []).filter((role) => role !== "ROOT"),
      status: statusFromEnabled(user.enabled),
    });
  }, [reset, userSwr.data]);

  const goList = () => navigate(ROUTE_PATH.USER_PAGE_PERMISSIONS);

  const onSubmit = async (values: UserEditFormValues) => {
    if (!userId) return;
    setLoading(true);
    try {
      await Promise.all([
        updateAccessUser(userId, {
          fullName: values.fullName.trim(),
          email: values.email.trim(),
          enabled: enabledFromStatus(values.status),
        }),
        assignAccessUserRoles(userId, values.roles),
      ]);
      showSnackbar({ type: SnackbarType.SUCCESS, message: "Đã cập nhật tài khoản." });
      goList();
    } catch (error) {
      showSnackbar({ type: SnackbarType.ERROR, message: getErrorMessage(error) });
    } finally {
      setLoading(false);
    }
  };

  if (!canManageUsers) return <Navigate to={ROUTE_PATH.NO_ACCESS} replace />;
  if (!userId) return <Navigate to={ROUTE_PATH.USER_PAGE_PERMISSIONS} replace />;

  if (userSwr.isLoading && !userSwr.data) {
    return (
      <Stack sx={{ height: `calc(100vh - ${STYLE.HEIGHT_HEADER}px)`, p: 3 }}>
        <LoadingComponent />
      </Stack>
    );
  }

  if (userSwr.error || !userSwr.data) {
    return <Navigate to={ROUTE_PATH.USER_PAGE_PERMISSIONS} replace />;
  }

  if (!canManageTarget(userSwr.data, me?.id, isRoot)) {
    return <Navigate to={ROUTE_PATH.NO_ACCESS} replace />;
  }

  return (
    <Stack sx={{ height: `calc(100vh - ${STYLE.HEIGHT_HEADER}px)`, boxSizing: "border-box", minHeight: 0 }}>
      <FormPageHeader
        title={`Sửa tài khoản — ${userSwr.data.fullName}`}
        backLabel="Quay lại danh sách"
        cancelLabel="Hủy"
        saveLabel="Lưu thay đổi"
        onBack={goList}
        onCancel={goList}
        onSave={() => void handleSubmit(onSubmit)()}
        loading={loading}
      />

      <Stack sx={{ flex: 1, minHeight: 0, p: 3, overflow: "auto" }}>
        <Stack
          component="form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void handleSubmit(onSubmit)();
          }}
          sx={{
            border: "1px solid #E5E7EB",
            borderRadius: "10px",
            bgcolor: "#FFFFFF",
            p: 3,
            gap: 2.5,
            maxWidth: 720,
          }}
        >
          <Typography sx={{ ...TYPOGRAPHY_STYLES.md.semiBold, color: "#101828" }}>Thông tin tài khoản</Typography>
          <Typography sx={{ ...TYPOGRAPHY_STYLES.sm.regular, color: "#667085" }}>
            SĐT đăng nhập: {userSwr.data.phone} (không đổi được).
          </Typography>

          <Controller
            name="fullName"
            control={control}
            render={({ field }) => (
              <TextInput
                label="Họ tên"
                requiredMark
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                disabled={loading}
                error={Boolean(errors.fullName)}
                errorMessage={errors.fullName?.message}
              />
            )}
          />

          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <TextInput
                label="Email"
                requiredMark
                type="email"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                disabled={loading}
                error={Boolean(errors.email)}
                errorMessage={errors.email?.message}
              />
            )}
          />

          <HighlightStatusToggle
            label="Trạng thái tài khoản"
            checked={enabledFromStatus(status)}
            disabled={loading}
            activeLabel="Active"
            inactiveLabel="Inactive"
            onCheckedChange={(checked) => setValue("status", (checked ? "Active" : "Inactive") as AccountStatus, { shouldValidate: true })}
          />

          <Controller
            name="roles"
            control={control}
            render={({ field }) => (
              <MultiSelectInput
                label="Quyền / module"
                requiredMark
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                options={roleOptions}
                disabled={loading}
                placeholder="Chọn một hoặc nhiều module…"
                helperText="Có thể chọn nhiều module. Bắt buộc ít nhất 1 quyền."
                error={Boolean(errors.roles)}
                errorMessage={errors.roles?.message}
              />
            )}
          />
        </Stack>
      </Stack>
    </Stack>
  );
};

export default UserEditPage;
