import { Visibility, VisibilityOff } from "@mui/icons-material";
import { IconButton, InputAdornment, Stack, Typography } from "@mui/material";
import { yupResolver } from "@hookform/resolvers/yup";
import { Controller, useForm } from "react-hook-form";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { authApi } from "@/apis";
import { TYPOGRAPHY_STYLES } from "@/common/constant/typography.constant";
import { TextInput } from "@/components/form";
import { FormPageHeader } from "@/components/page-header/form-page-header.component";
import { SnackbarType, useSnackbar } from "@/hooks/use-snackbar.hook";
import { clearAuth } from "@/redux/auth/auth.slice";
import { useAppDispatch } from "@/redux/store.redux";
import { ROUTE_PATH } from "@/router/route.path";
import { STYLE } from "@/theme/design-tokens";
import { getErrorMessage } from "@/trading-ui/common/utils";

import {
  changePasswordFormSchema,
  PASSWORD_MIN_LENGTH,
  type ChangePasswordFormValues,
} from "./permission.constant";

const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { showSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: yupResolver(changePasswordFormSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmNewPassword: "" },
  });

  const goDashboard = () => navigate(ROUTE_PATH.DASHBOARD);

  const onSubmit = async (values: ChangePasswordFormValues) => {
    setLoading(true);
    try {
      await authApi.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      showSnackbar({ type: SnackbarType.SUCCESS, message: "Đã đổi mật khẩu. Vui lòng đăng nhập lại." });
      try {
        await authApi.logout();
      } finally {
        dispatch(clearAuth());
        navigate(ROUTE_PATH.LOGIN, { replace: true });
      }
    } catch (error) {
      showSnackbar({ type: SnackbarType.ERROR, message: getErrorMessage(error) });
    } finally {
      setLoading(false);
    }
  };

  const visibilityAdornment = (visible: boolean, onToggle: () => void, label: string) => (
    <InputAdornment position="end">
      <IconButton aria-label={label} edge="end" onClick={onToggle} disabled={loading}>
        {visible ? <VisibilityOff /> : <Visibility />}
      </IconButton>
    </InputAdornment>
  );

  return (
    <Stack sx={{ height: `calc(100vh - ${STYLE.HEIGHT_HEADER}px)`, boxSizing: "border-box", minHeight: 0 }}>
      <FormPageHeader
        title="Đổi mật khẩu"
        backLabel="Quay lại"
        cancelLabel="Hủy"
        saveLabel="Lưu mật khẩu"
        onBack={goDashboard}
        onCancel={goDashboard}
        onSave={() => void handleSubmit(onSubmit)()}
        loading={loading}
      />

      <Stack sx={{ flex: 1, minHeight: 0, p: 3 }}>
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
            maxWidth: 560,
          }}
        >
          <Typography sx={{ ...TYPOGRAPHY_STYLES.md.semiBold, color: "#101828" }}>Bảo mật tài khoản</Typography>
          <Typography sx={{ ...TYPOGRAPHY_STYLES.sm.regular, color: "#667085" }}>
            Nhập mật khẩu hiện tại và mật khẩu mới (tối thiểu {PASSWORD_MIN_LENGTH} ký tự). Sau khi đổi, bạn sẽ đăng nhập lại.
          </Typography>

          <Controller
            name="currentPassword"
            control={control}
            render={({ field }) => (
              <TextInput
                label="Mật khẩu hiện tại"
                requiredMark
                type={showCurrent ? "text" : "password"}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                disabled={loading}
                error={Boolean(errors.currentPassword)}
                errorMessage={errors.currentPassword?.message}
                endAdornment={visibilityAdornment(showCurrent, () => setShowCurrent((prev) => !prev), "Hiện mật khẩu hiện tại")}
              />
            )}
          />

          <Controller
            name="newPassword"
            control={control}
            render={({ field }) => (
              <TextInput
                label="Mật khẩu mới"
                requiredMark
                type={showNew ? "text" : "password"}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                disabled={loading}
                helperText={`Tối thiểu ${PASSWORD_MIN_LENGTH} ký tự.`}
                error={Boolean(errors.newPassword)}
                errorMessage={errors.newPassword?.message}
                endAdornment={visibilityAdornment(showNew, () => setShowNew((prev) => !prev), "Hiện mật khẩu mới")}
              />
            )}
          />

          <Controller
            name="confirmNewPassword"
            control={control}
            render={({ field }) => (
              <TextInput
                label="Nhập lại mật khẩu mới"
                requiredMark
                type={showConfirm ? "text" : "password"}
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                disabled={loading}
                error={Boolean(errors.confirmNewPassword)}
                errorMessage={errors.confirmNewPassword?.message}
                endAdornment={visibilityAdornment(showConfirm, () => setShowConfirm((prev) => !prev), "Hiện xác nhận mật khẩu")}
              />
            )}
          />
        </Stack>
      </Stack>
    </Stack>
  );
};

export default ChangePasswordPage;
