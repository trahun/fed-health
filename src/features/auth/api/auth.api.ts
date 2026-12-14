export type Role = 'researcher' | 'hospital_admin' | 'clinician';

export interface User {
  id: string;
  email: string;
  displayName: string;
  institution: string;
  role: Role;
}

export interface Session {
  user: User;
  token: string;
}

export type ProfilePatch = Partial<Pick<User, 'displayName' | 'institution'>>;

/** Data-access contract of the auth feature. Implemented by the mock backend (or a real REST client). */
export interface AuthApi {
  login(email: string, password: string): Promise<Session>;
  updateProfile(userId: string, patch: ProfilePatch): Promise<User>;
}

export type AuthServices = { auth: AuthApi };
