import { useEffect, useRef } from "react";

import { getMe, restoreMockSession } from "@/apis/auth/auth.api";
import { isJavaBackend } from "@/common/config/app.config";
import { clearAuth, setUser } from "@/redux/auth/auth.slice";
import { store, useAppDispatch, useAppSelector } from "@/redux/store.redux";

const rolesFingerprint = (roles: readonly string[] | undefined, pagePermissions: unknown): string =>
  JSON.stringify({
    roles: [...(roles ?? [])].sort(),
    pagePermissions: pagePermissions ?? [],
  });

/**
 * Đồng bộ quyền từ /me sau rehydrate và khi tab focus lại.
 * Redux persist giữ roles lúc login — không gọi /me thì F5 vẫn thấy quyền cũ dù ROOT đã sửa.
 */
export const AuthSessionSync = () => {
  const dispatch = useAppDispatch();
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const syncing = useRef(false);

  useEffect(() => {
    if (!accessToken) return;

    const sync = async () => {
      if (syncing.current) return;
      const snapshot = store.getState().auth;
      if (!snapshot.accessToken || !snapshot.user) return;

      syncing.current = true;
      try {
        if (!isJavaBackend()) {
          restoreMockSession(snapshot.user, snapshot.accessToken);
        }
        const me = await getMe();
        const current = store.getState().auth.user;
        if (!current) return;
        const before = rolesFingerprint(current.roles, current.pagePermissions);
        const after = rolesFingerprint(me.roles, me.pagePermissions);
        if (before !== after || current.displayName !== me.displayName || current.root !== me.root) {
          dispatch(setUser(me));
        }
      } catch (error) {
        const status =
          error && typeof error === "object" && "status" in error && typeof error.status === "number"
            ? error.status
            : 0;
        if (status === 401 || status === 403) {
          dispatch(clearAuth());
        }
      } finally {
        syncing.current = false;
      }
    };

    void sync();

    const onFocus = () => {
      void sync();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [accessToken, dispatch]);

  return null;
};
