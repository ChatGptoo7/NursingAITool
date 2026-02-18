import { Types } from "mongoose";
import { IUser, User } from "../../models/User";
import { IUserDocument } from "../../Interface/Authentication/IUser";
import { RoleModel } from "../../models/Role";
// import { DocumentModel } from "../../models/Documents";
import { IRole } from "../../models/Role";
import { ROLE_TYPE_DB_MAP, RoleType } from "../../enums/RoleTypes";
import { UserWithRole } from "../../types/mongoose/UserWithRole";
import { UserType } from "../../enums/UserType";
import { ROLE_NAME_MAP } from "../../constants/role.constants";


interface CreateRoleRepoDTO {
  name: string;
  roleType: RoleType;
  permissions: string[];
  createdByAdminId: Types.ObjectId;
  isActive?: boolean;
}

export class UserRepository {

  async findByEmail(email: string): Promise<IUserDocument | null> {
    return User.findOne({ email }).select("+password");
  }

  async create(
    data: Partial<IUserDocument>
  ): Promise<IUserDocument> {
    const user = new User(data);
    return user.save();
  }


  async updateLastLogin(userId: Types.ObjectId): Promise<void> {
    await User.updateOne(
      { _id: userId },
      { $set: { lastLoginAt: new Date() } }
    );
  }

  async findRoleByNameAndCreator(
    name: string,
    createdByAdminId: Types.ObjectId
  ): Promise<IRole | null> {
    return RoleModel.findOne({
      name,
      createdByAdminId,
      isActive: true,
    });
  }

  async createRole(
    data: CreateRoleRepoDTO
  ): Promise<IRole> {
    const role = new RoleModel({
      ...data,
      isActive: data.isActive ?? true,
    });

    return role.save();
  }


  async findAllRoles(): Promise<IRole[]> {
    return RoleModel.find({ isActive: true })
      .select("name roleType permissions isActive createdAt updatedAt")
      .sort({ createdAt: -1 });
  }

  async findUserById(
    userId: string
  ): Promise<IUserDocument | null> {
    return User.findById(userId)
      .select("-password");
  }
  async findUserByIdWithRole(
    userId: string
  ): Promise<UserWithRole | null> {
    return User.findById(userId)
      .populate("roleId", "name")
      .select(
        "firstName lastName email userType roleId state city profilePicUrl isActive lastLoginAt createdAt updatedAt"
      )
      .lean<UserWithRole>();
  }

  // async findAllUsers(
  //   filters: {
  //     userType?: string;
  //     invitedByAdminId?: Types.ObjectId;
  //   }
  // ): Promise<UserWithRole[]> {
  //   const query: Record<string, unknown> = {
  //     deletedAt: null
  //   };

  //   if (filters.userType) {
  //     query.userType = filters.userType;
  //   }

  //   if (filters.userType === UserType.NURSE && filters.invitedByAdminId) {
  //     query.invitedByAdminId = filters.invitedByAdminId;
  //   }

  //   return User.find(query)
  //     .populate("roleId", "name")
  //     .select(
  //       "firstName lastName email userType profilePicUrl roleId isActive createdAt"
  //     )
  //     .sort({ createdAt: -1 })
  //     .lean<UserWithRole[]>();
  // }

  async findAllUsers(filters: {
    userType?: string;
    invitedByAdminId?: Types.ObjectId;
    skip: number;
    limit: number;
  }): Promise<{ users: UserWithRole[]; total: number }> {

    const query: Record<string, unknown> = {
      deletedAt: null
    };

    if (filters.userType) {
      query.userType = filters.userType;
    }

    if (filters.userType === UserType.NURSE && filters.invitedByAdminId) {
      query.invitedByAdminId = filters.invitedByAdminId;
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .populate("roleId", "name")
        .select(
          "firstName lastName email userType profilePicUrl roleId isActive createdAt"
        )
        .sort({ createdAt: -1 })
        .skip(filters.skip)
        .limit(filters.limit)
        .lean<UserWithRole[]>(),

      User.countDocuments(query)
    ]);

    return { users, total };
  }


  async updateUserActiveStatus(
    userId: Types.ObjectId,
    isActive: boolean
  ): Promise<void> {
    await User.updateOne(
      { _id: userId },
      { $set: { isActive } }
    );
  }

  async updateUserById(
    userId: Types.ObjectId,
    updateData: Partial<IUserDocument>
  ): Promise<void> {
    await User.updateOne(
      { _id: userId },
      { $set: updateData }
    );
  }


  async findByIdWithPassword(
    userId: string
  ): Promise<IUserDocument | null> {
    return User.findById(userId).select("+password");
  }

  async updateUserPassword(
    userId: Types.ObjectId,
    password: string
  ): Promise<void> {
    await User.updateOne(
      { _id: userId },
      { $set: { password } }
    );
  }


  async countUsersByType(userType: UserType): Promise<number> {
    return User.countDocuments({
      userType,
      deletedAt: null,
    });
  }

  async softDeleteUser(
    userId: Types.ObjectId
  ): Promise<void> {
    await User.updateOne(
      { _id: userId },
      {
        $set: {
          isActive: false,
          deletedAt: new Date()
        }
      }
    );
  }

  async findUsersByEmails(
    emails: string[],
    invitedByAdminId: Types.ObjectId
  ): Promise<{ email: string }[]> {
    return User.find({
      email: { $in: emails },
      invitedByAdminId,
      deletedAt: null
    }).select("email");
  }

  async getSystemUserRoleId(): Promise<Types.ObjectId> {
    const role = await RoleModel.findOne({
      roleType: "systemuser",
      isActive: true
    }).select("_id");

    if (!role) {
      throw new Error("System user role not found");
    }

    return role._id;
  }

  async bulkInsertUsers(data: Partial<IUser>[]): Promise<void> {
    await User.insertMany(data);
  };

  // async getDashboardDocumentCounts(
  //   nurseIds: Types.ObjectId[] | Types.ObjectId
  // ): Promise<{
  //   totalReportCount: number;
  //   totalDraftReportCount: number;
  //   totalCompletedReportCount: number;
  // }> {
  //   const matchStage = Array.isArray(nurseIds)
  //     ? { nurseId: { $in: nurseIds } }
  //     : { nurseId: nurseIds };

  //   const result = await DocumentModel.aggregate([
  //     { $match: matchStage },
  //     {
  //       $group: {
  //         _id: "$status",
  //         count: { $sum: 1 }
  //       }
  //     }
  //   ]);

  //   let totalReportCount = 0;
  //   let totalDraftReportCount = 0;
  //   let totalCompletedReportCount = 0;

  //   for (const item of result) {
  //     totalReportCount += item.count;

  //     if (item._id === "DRAFT") {
  //       totalDraftReportCount = item.count;
  //     }

  //     if (item._id === "REPORT_READY") {
  //       totalCompletedReportCount = item.count;
  //     }
  //   }

  //   return {
  //     totalReportCount,
  //     totalDraftReportCount,
  //     totalCompletedReportCount
  //   };
  // }
  async findNurseIdsByAdmin(
    adminId: Types.ObjectId
  ): Promise<Types.ObjectId[]> {
    const nurses = await User.find(
      {
        userType: UserType.NURSE,
        invitedByAdminId: adminId,
        deletedAt: null
      },
      { _id: 1 }
    ).lean();

    return nurses.map(n => n._id);
  };
  async findActiveUserById(
    userId: string
  ): Promise<IUserDocument | null> {
    if (!Types.ObjectId.isValid(userId)) {
      return null;
    }

    return User.findOne({
      _id: new Types.ObjectId(userId),
      isActive: true,
      deletedAt: null
    }).select("_id email role permissions");
  }
}
