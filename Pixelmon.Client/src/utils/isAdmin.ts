import type { User } from '../types/User';

export default function isAdmin(user: User | null) {
  return user !== null && user.permissionLevel <= 3;
}
