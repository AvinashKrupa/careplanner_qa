import axiosInstance from '@/services';
import type { AxiosResponse } from 'axios';
import { API_ENDPOINTS } from './apiEndpoints';

export type RawPermission = {
  permissionid: string;
  moduleidentifer: string;
  parentmoduleidentifer: string;
  fullaccess: boolean;
  viewOnly: boolean;
  noAccess: boolean;
};

export type Role = {
  roleId: string;
  roleName: string;
  permission: RawPermission[];
};

export type UserPermissionResponse = {
  organizationId: string;
  userId: string;
  roles: Role[];
};

export const fetchUserPermissions =
  async (): Promise<UserPermissionResponse> => {
    const res: AxiosResponse<UserPermissionResponse> = await axiosInstance.get(
      API_ENDPOINTS.permission.getUserPermissions,
    );
    return res.data;
  };
