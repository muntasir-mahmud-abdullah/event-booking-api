export interface IUser{
  name: string;
  email: string;
  password: string;
  role: UserRole ;
}

export const USER_ROLES = ["attendee", "organizer"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const isValidRole = (role: unknown): role is UserRole => {
  return USER_ROLES.includes(role as UserRole);
};