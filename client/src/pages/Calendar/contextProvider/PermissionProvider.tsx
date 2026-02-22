import React, {
  createContext,
  FC,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { toast } from 'react-toastify';
import { fetchUserPermissions } from '../services/permissionService';
import {
  NormalizedPermissions,
  PermissionState,
} from './types/permissionTypes';
import { Permissions } from '@/lib/permissions';

type PermissionFlags = {
  fullaccess: boolean;
  viewOnly: boolean;
  noAccess: boolean;
};

export enum PermissionLevel {
  NO_ACCESS = 'NO_ACCESS',
  VIEW_ONLY = 'VIEW_ONLY',
  FULL_ACCESS = 'FULL_ACCESS',
}

type PermissionContextValue = {
  loading: boolean;
  permissions: NormalizedPermissions | null;

  hasPermission: (identifier: string) => boolean;
  isFullAccess: (identifier: string) => boolean;
  isViewOnly: (identifier: string) => boolean;
  isNoAccess: (identifier: string) => boolean;

  resolveStaffPermission: (params: {
    staffId: string;
    loggedInUserId: string | null;
    myPermission: string;
    otherPermission: string;
  }) => PermissionLevel;

  /** replaces useTabPermissions */
  getTabPermissionLevel: (params: {
    appointment?: { staffs?: Array<{ staffId: string }> };
    userId: string | null;
    mode?: 'create' | 'edit';
    myPermission: string;
    otherPermission: string;
  }) => PermissionLevel;
};

const PermissionContext = createContext<PermissionContextValue | undefined>(
  undefined,
);

function normalizeKey(s: string | Permissions): string {
  return String(s)
    .trim()
    .toLowerCase()
    .replace(/[\s]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/[^a-z0-9-]/g, '');
}

function applyPrecedence(
  existing: PermissionState,
  incoming: PermissionState,
): PermissionState {
  if (!existing) return { ...incoming };

  const noAccess = existing.noAccess || incoming.noAccess;
  const fullaccess = noAccess
    ? false
    : existing.fullaccess || incoming.fullaccess;
  const viewOnly =
    noAccess || fullaccess ? false : existing.viewOnly || incoming.viewOnly;

  return { noAccess, fullaccess, viewOnly };
}

function resolvePermissionLevel(flags?: PermissionFlags): PermissionLevel {
  if (!flags || flags.noAccess) {
    return PermissionLevel.NO_ACCESS;
  }

  if (flags.fullaccess) {
    return PermissionLevel.FULL_ACCESS;
  }

  if (flags.viewOnly) {
    return PermissionLevel.VIEW_ONLY;
  }

  return PermissionLevel.NO_ACCESS;
}

export const PermissionProvider: FC<{ children: ReactNode }> = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [permissions, setPermissions] = useState<NormalizedPermissions | null>(
    null,
  );
  const token = sessionStorage.getItem('authToken');

  const isAuthorized = Boolean(token);

  useEffect(() => {
    if (!isAuthorized) return;

    const init = async (): Promise<void> => {
      setLoading(true);

      try {
        const resp = await fetchUserPermissions();

        const norm: NormalizedPermissions = {};

        (resp.roles || []).forEach((role) => {
          (role.permission || []).forEach(
            (p: {
              moduleidentifer: string;
              fullaccess: boolean;
              viewOnly: boolean;
              noAccess: boolean;
            }) => {
              const key = normalizeKey(p.moduleidentifer);

              const incoming = {
                fullaccess: Boolean(p.fullaccess),
                viewOnly: Boolean(p.viewOnly),
                noAccess: Boolean(p.noAccess),
              };

              norm[key] = applyPrecedence(norm[key], incoming);
            },
          );
        });

        setPermissions(norm);
      } catch (err) {
        console.error('Failed loading permissions', err);
        toast.error('Failed to load user permissions');
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [isAuthorized]);

  const resolveStaffPermission = ({
    staffId,
    loggedInUserId,
    myPermission,
    otherPermission,
  }: {
    staffId: string;
    loggedInUserId: string | null;
    myPermission: string;
    otherPermission: string;
  }): PermissionLevel => {
    if (!permissions) return PermissionLevel.NO_ACCESS;

    const isOwnStaff =
      Boolean(loggedInUserId) && String(staffId) === String(loggedInUserId);

    const permissionKey = isOwnStaff ? myPermission : otherPermission;

    const normalizedKey = normalizeKey(permissionKey);

    return resolvePermissionLevel(permissions[normalizedKey]);
  };

  const getTabPermissionLevel = ({
    appointment,
    userId,
    mode = 'edit',
    myPermission,
    otherPermission,
  }: {
    appointment?: { staffs?: Array<{ staffId: string }> };
    userId: string | null;
    mode?: 'create' | 'edit';
    myPermission: string;
    otherPermission: string;
  }): PermissionLevel => {
    if (!permissions) return PermissionLevel.NO_ACCESS;

    const appointmentStaffId =
      Array.isArray(appointment?.staffs) && appointment.staffs.length > 0
        ? appointment.staffs[0].staffId
        : null;

    const effectiveUserId = userId || sessionStorage.getItem('userId');

    const effectiveStaffId =
      mode === 'create' && !appointmentStaffId
        ? effectiveUserId
        : appointmentStaffId;

    return effectiveStaffId
      ? resolveStaffPermission({
          staffId: effectiveStaffId,
          loggedInUserId: effectiveUserId,
          myPermission,
          otherPermission,
        })
      : PermissionLevel.NO_ACCESS;
  };

  /* ---------------- Simple flags ---------------- */

  const hasPermission = (identifier: string): boolean => {
    if (!permissions) return false;
    const flags = permissions[normalizeKey(identifier)];
    return Boolean(
      flags && !flags.noAccess && (flags.fullaccess || flags.viewOnly),
    );
  };

  const isFullAccess = (identifier: string): boolean =>
    Boolean(permissions?.[normalizeKey(identifier)]?.fullaccess);

  const isViewOnly = (identifier: string): boolean =>
    Boolean(permissions?.[normalizeKey(identifier)]?.viewOnly);

  const isNoAccess = (identifier: string): boolean =>
    Boolean(permissions?.[normalizeKey(identifier)]?.noAccess);

  const value = useMemo<PermissionContextValue>(
    () => ({
      loading,
      permissions,
      hasPermission,
      isFullAccess,
      isViewOnly,
      isNoAccess,
      resolveStaffPermission,
      getTabPermissionLevel,
    }),
    [loading, permissions],
  );

  return (
    <PermissionContext.Provider value={value}>
      {children}
    </PermissionContext.Provider>
  );
};

export const usePermissions = (): PermissionContextValue => {
  const ctx = useContext(PermissionContext);
  if (!ctx) {
    throw new Error('usePermissions must be used inside PermissionProvider');
  }
  return ctx;
};
