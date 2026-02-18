export interface CreateSuperAdminDTO {
  name: string;
  email: string;
};

export interface LoginSuperAdminDTO {
  email: string;
};

export interface DeactivateAdminDTO {
  adminId: string;
  superAdminId: string;
};

export interface ActivateAdminDTO {
  adminId: string;
  superAdminId: string;
};
