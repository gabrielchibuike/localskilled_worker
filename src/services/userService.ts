import { UserModel } from "../models/User";

export class UserService {
  static async getProfile(userId: number) {
    const user = await UserModel.findById(userId);
    if (!user) throw new Error("User not found");
    const { password, ...safeUser } = user;
    return safeUser;
  }
}
