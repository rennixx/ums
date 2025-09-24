export interface AuthResponse {
  user: {
    id: string;
    email: string;
    isVerified?: boolean;
    mfaEnabled?: boolean;
    profile?: {
      id: string;
      firstName: string;
      lastName: string;
      avatar?: string;
    };
    roles?: {
      id: string;
      name: string;
      permissions: Permission[];
    }[];
  };
  accessToken: string;
  refreshToken: string;
}

export interface MfaSetupResponse {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

export interface Permission {
  id: string;
  name: string;
  resource: string;
  action: string;
  description?: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  iat?: number;
  exp?: number;
}