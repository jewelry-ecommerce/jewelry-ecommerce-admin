import { LockResetRounded, LogoutRounded, PersonOutlineRounded } from "@mui/icons-material";
import { Avatar, Divider, IconButton, Menu, MenuItem, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { authApi } from "@/apis";
import { commonConfig } from "@/common/config/app.config";
import { TYPOGRAPHY_STYLES } from "@/common/constant/typography.constant";
import { ROLE_LABELS } from "@/permissions/role.constant";
import { clearAuth } from "@/redux/auth/auth.slice";
import { useAppDispatch, useAppSelector } from "@/redux/store.redux";
import { ROUTE_PATH } from "@/router/route.path";
import { COLOR, STYLE } from "@/theme/design-tokens";

export const DashboardHeader = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const [userMenuAnchor, setUserMenuAnchor] = useState<HTMLElement | null>(null);

  const openUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setUserMenuAnchor(event.currentTarget);
  };

  const handleChangePassword = () => {
    setUserMenuAnchor(null);
    navigate(ROUTE_PATH.CHANGE_PASSWORD);
  };

  const handleLogout = async () => {
    setUserMenuAnchor(null);
    try {
      await authApi.logout();
    } finally {
      dispatch(clearAuth());
      navigate(ROUTE_PATH.LOGIN, { replace: true });
    }
  };

  return (
    <Stack
      component="header"
      direction="row"
      alignItems="center"
      sx={{
        position: "fixed",
        inset: "0 0 auto 0",
        zIndex: (theme) => theme.zIndex.appBar,
        height: STYLE.HEIGHT_HEADER,
        px: 2,
        bgcolor: "#141414",
      }}
    >
      <Typography sx={{ fontSize: 18, fontWeight: 700, color: "#FFFFFF" }}>{commonConfig.BRAND_NAME} Admin</Typography>
      <Stack direction="row" alignItems="center" spacing={1} sx={{ ml: "auto" }}>
        <Typography
          sx={{ px: 1.25, py: 0.75, border: "1px solid #64748B", borderRadius: 1, color: "#FFFFFF", ...TYPOGRAPHY_STYLES.sm.bold }}
        >
          JEWELRY
        </Typography>
        <Divider orientation="vertical" flexItem sx={{ borderColor: "#FFFFFF", mx: 0.5 }} />
        <Stack
          direction="row"
          alignItems="center"
          spacing={0.75}
          onClick={openUserMenu}
          sx={{ cursor: "pointer", userSelect: "none" }}
        >
          <IconButton aria-label="Tài khoản" sx={{ p: 0.25 }}>
            <Avatar
              src={user?.avatar ?? undefined}
              alt={user?.displayName ?? "Admin"}
              sx={{ width: 38, height: 38, border: "3px solid #FFFFFF", bgcolor: "#334155" }}
            >
              <PersonOutlineRounded sx={{ fontSize: 17 }} />
            </Avatar>
          </IconButton>
          <Typography sx={{ color: "#FFFFFF", ...TYPOGRAPHY_STYLES.base.bold }}>{user?.displayName ?? "Admin"}</Typography>
        </Stack>
      </Stack>
      <Menu
        anchorEl={userMenuAnchor}
        open={Boolean(userMenuAnchor)}
        onClose={() => setUserMenuAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Stack spacing={0.25} sx={{ px: 2, py: 1.25 }}>
          <Typography sx={{ ...TYPOGRAPHY_STYLES.base.semiBold }}>{user?.displayName ?? "Admin"}</Typography>
          <Typography sx={{ ...TYPOGRAPHY_STYLES.sm.regular, color: COLOR.NEUTRAL[500] }}>{user?.email ?? "—"}</Typography>
          {user ? (
            <Typography sx={{ ...TYPOGRAPHY_STYLES.sm.regular, color: COLOR.BRAND[600] }}>{ROLE_LABELS[user.role]}</Typography>
          ) : null}
        </Stack>
        <Divider />
        <MenuItem onClick={handleChangePassword} sx={{ gap: 1 }}>
          <LockResetRounded fontSize="small" />
          Đổi mật khẩu
        </MenuItem>
        <MenuItem onClick={() => void handleLogout()} sx={{ gap: 1, color: COLOR.STATUS.dangerFg }}>
          <LogoutRounded fontSize="small" />
          Đăng xuất
        </MenuItem>
      </Menu>
    </Stack>
  );
};
