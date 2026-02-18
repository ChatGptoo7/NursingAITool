import { SuperAdmin, ISuperAdmin, SuperAdminDocument } from "../../models/superAdmin";
import { Types } from "mongoose";
import { User } from "../../models/User";
import { IUserDocument } from "../../Interface/Authentication/IUser";
import { UserType } from "../../enums/UserType";


export class SuperAdminRepository {
  async findByEmail(email: string): Promise<ISuperAdmin | null> {
    return SuperAdmin.findOne({ email }).lean<ISuperAdmin>();
  }

  async create(data: {
    name: string;
    email: string;
    password: string;
    type: string;
  }): Promise<ISuperAdmin> {
    return SuperAdmin.create(data);
  }

  async findByEmailWithPassword(
    email: string
  ): Promise<SuperAdminDocument | null> {
    return SuperAdmin.findOne({ email }).select("+password");
  };

  async existsByUserId(
    superAdminId: Types.ObjectId
  ): Promise<boolean> {
    const count = await SuperAdmin.countDocuments({
      _id: superAdminId,
      type: UserType.SUPER_ADMIN,
    });

    return count > 0;
  }

  async findAdminById(
    adminId: string
  ): Promise<IUserDocument | null> {
    return User.findOne({
      _id: adminId,
      userType: UserType.ADMIN,
      deletedAt: null,
    });
  }

  async deactivateAdminById(
    adminId: Types.ObjectId
  ): Promise<void> {
    await User.updateOne(
      { _id: adminId },
      { $set: { isActive: false } }
    );
  };

  async deactivateNursesInvitedByAdmin(
    adminId: Types.ObjectId
  ): Promise<void> {
    await User.updateMany(
      {
        userType: UserType.NURSE,
        invitedByAdminId: adminId,
        deletedAt: null,
      },
      { $set: { isActive: false } }
    );
  };

  async activateAdminById(
    adminId: Types.ObjectId
  ): Promise<void> {
    await User.updateOne(
      { _id: adminId },
      { $set: { isActive: true } }
    );
  }

}
