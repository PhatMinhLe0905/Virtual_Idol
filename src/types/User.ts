export type UserRole = "user" | "premium" | "admin";
export type AuthProvider = "local" | "google" | "facebook";

export interface AccountUser {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  provider: AuthProvider;
  role: UserRole;
}
