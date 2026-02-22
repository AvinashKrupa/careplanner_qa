export type PermissionFlags = {
  fullaccess: boolean;
  viewOnly: boolean;
  noAccess: boolean;
};

export type NormalizedPermissions = {
  [key: string]: PermissionFlags;
};

export interface PermissionState {
  noAccess: boolean;
  fullaccess: boolean;
  viewOnly: boolean;
}
