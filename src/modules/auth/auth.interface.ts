export type UserRole = "attendee" | "organizer";

export interface IUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export const isValidRole = (role: unknown): role is UserRole => {
  return role === "attendee" || role === "organizer";
};