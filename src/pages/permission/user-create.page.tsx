import { Visibility, VisibilityOff } from "@mui/icons-material";
import { IconButton, InputAdornment, Stack, Typography } from "@mui/material";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import { useMemo, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { createAccessUser } from "@/apis/java/java-page-permission.api";
import { TYPOGRAPHY_STYLES } from "@/common/constant/typography.constant";
import { MultiSelectInput, TextInput } from "@/components/form";
import { FormPageHeader } from "@/components/page-header/form-page-header.component";
import { SnackbarType, useSnackbar } from "@/hooks/use-snackbar.hook";
import { useAppSelector } from "@/redux/store.redux";
import { ROUTE_PATH } from "@/router/route.path";
import { STYLE } from "@/theme/design-tokens";
import { HighlightStatusToggle } from "@/trading-ui/components/switch/highlight-status-toggle.component";
import { getErrorMessage } from "@/trading-ui/common/utils";

import {
  enabledFromStatus,
  emptyUserCreateForm,
  filterAssignableRoles,
  PASSWORD_MIN_LENGTH,
  userCreateFormSchema,
  type AccountStatus,
  type UserCreateFormValues,
} from "./permission.constant";

const UserCreatePage = () => {
  const navigate = useNavigate();
  const { showSnackbar } = useSnackbar();
  const me = useAppSelector((state) => state.auth.user);
  const isRoot = Boolean(me?.root || me?.roles?.includes("ROOT"));
  const isAdmin = Boolean(me?.roles?.includes("ADMIN"));
  const canManageUsers = isRoot || isAdmin;
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const assignableRoles = useMemo(() => filterAssignableRoles(isRoot), [isRoot]);
  const roleOptions = useMemo(
    () => assignableRoles.map((role) => ({ value: role.value, label: role.label })),
    [assignableRoles],
  );

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UserCreateFormValues>({
    resolver: yupResolver(userCreateFormSchema),
    defaultValues: emptyUserCreateForm(),
  });

  const status = watch("status");

  const goList = () => navigate(ROUTE_PATH.USER_PAGE_PERMISSIONS);

  const onSubmit = async (values: UserCreateFormValues) => {
    setLoading(true);
    try {
      await createAccessUser({
        fullName: values.fullName.trim(),
        phone: values.phone.trim(),
        email: values.email.trim(),
        password: values.password,
        roles: values.roles,
        enabled: enabledFromStatus(values.status),
      });
      showSnackbar({ type: SnackbarType.SUCCESS, message: "Đã tạo tài khoản." });
      goList();
    } catch (error) {
      showSnackbar({ type: SnackbarType.ERROR, message: getErrorMessage(error) });
    } finally {
      setLoading(false);
    }
  };

  if (!canManageUsers) return <Navigate to={ROUTE_PATH.NO_ACCESS} replace />;

  return (
    <Stack sx={{ height: `calc(100vh - ${STYLE.HEIGHT_HEADER}px)`, boxSizing: "border-box", minHeight: 0 }}>
      <FormPageHeader
        title="Tạo tài khoản nhân viên"
        backLabel="Quay lại danh sách"
        cancelLabel="Hủy"
        saveLabel="Tạo tài khoản"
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
            name="phone"
            control={control}
            render={({ field }) => (
              <TextInput
                label="Số điện thoại"
                requiredMark
                type="tel"
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                disabled={loading}
                helperText="Dùng để đăng nhập hệ thống."
                error={Boolean(errors.phone)}
                errorMessage={errors.phone?.message}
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

          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <TextInput
                label="Mật khẩu"
                requiredMark
                type={showPassword ? "text" : "password"}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                disabled={loading}
                helperText={`Tối thiểu ${PASSWORD_MIN_LENGTH} ký tự.`}
                error={Boolean(errors.password)}
                errorMessage={errors.password?.message}
                endAdornment={
                  <InputAdornment position="end">
                    <IconButton
                      aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                      edge="end"
                      onClick={() => setShowPassword((prev) => !prev)}
                      disabled={loading}
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                }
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
                helperText={
                  isRoot
                    ? "Có thể chọn nhiều module. ROOT có thể tạo thêm Quản trị viên vận hành."
                    : "Có thể chọn nhiều module. Chỉ gán được module nghiệp vụ."
                }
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

export default UserCreatePage;
