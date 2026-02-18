import bcrypt from "bcrypt";
import { StatusCodes } from "http-status-codes";
import { SuperAdminRepository } from "../superAdmin/SuperAdminRepositry";
import { ServiceResponse } from "../../commanService/responseHandler/ServiceResponse";
import { SUPER_ADMIN_MESSAGES } from "../../constants/messages";
import { CreateSuperAdminDTO, DeactivateAdminDTO, ActivateAdminDTO} from "../../Interface/Users/superadmin.dto";
import { EmailService } from "../../commanService/Email/EmailService";
import { USER_MESSAGES } from "../../constants/messages";
import JwtService from "../../commanService/JWT/JwtService";
import { Types } from "mongoose";
import { UserType } from "../../enums/UserType";

const DEFAULT_SUPER_ADMIN_PASSWORD = "superAdmin@123";

export class SuperAdminService {
  constructor(
    private readonly superAdminRepo: SuperAdminRepository,
    private readonly emailService: EmailService
  ) { }

  async createSuperAdmin(dto: CreateSuperAdminDTO) {
    const { name, email } = dto;

    const existing = await this.superAdminRepo.findByEmail(email);
    if (existing) {
      return ServiceResponse.failure(
        SUPER_ADMIN_MESSAGES.ALREADY_EXISTS,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    const hashedPassword = await bcrypt.hash(
      DEFAULT_SUPER_ADMIN_PASSWORD,
      10
    );

    const superAdmin = await this.superAdminRepo.create({
      name,
      email,
      password: hashedPassword,
      type: "superadmin"
    });


    try {
      await this.emailService.sendWelcomeEmail(
        name,
        email,
        DEFAULT_SUPER_ADMIN_PASSWORD
      );
    } catch (emailError) {
      console.error(
        "Failed to send super admin welcome email:",
        emailError
      );
    }

    return ServiceResponse.success(
      SUPER_ADMIN_MESSAGES.CREATED_SUCCESSFULLY,
      {
        name: superAdmin.name,
        email: superAdmin.email,
        type: superAdmin.type,
        createdAt: superAdmin.createdAt
      },
      StatusCodes.CREATED
    );
  }

  // services/SuperAdminService.ts
  async login(email: string, password: string) {
    const superAdmin =
      await this.superAdminRepo.findByEmailWithPassword(email);

    if (!superAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.INVALID_CREDENTIALS,
        null,
        StatusCodes.UNAUTHORIZED
      );
    }

    const isMatch = await bcrypt.compare(
      password,
      superAdmin.password
    );

    if (!isMatch) {
      return ServiceResponse.failure(
        USER_MESSAGES.INVALID_CREDENTIALS,
        null,
        StatusCodes.UNAUTHORIZED
      );
    }

    const tokenPayload = {
      userId: superAdmin._id.toString(),
      email: superAdmin.email,
      role: "superadmin",
      permissions: []
    };

    const tokens = JwtService.generateTokenPair(tokenPayload);

    return ServiceResponse.success(
      USER_MESSAGES.LOGIN_SUCCESS,
      {
        user: {
          id: superAdmin._id,
          email: superAdmin.email,
          type: superAdmin.type
        },
        tokens
      },
      StatusCodes.OK
    );
  };

  async deactivateAdminAndNurses(data: DeactivateAdminDTO) {
    const { adminId, superAdminId } = data;
    console.log("superAdminId:", superAdminId, "adminId:", adminId);

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(superAdminId)
      );
    console.log("isSuperAdmin:", isSuperAdmin);
    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const adminUser = await this.superAdminRepo.findAdminById(adminId);

    if (!adminUser) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    if (adminUser.userType !== UserType.ADMIN) {
      return ServiceResponse.failure(
        USER_MESSAGES.INVALID_USER_TYPE,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    await this.superAdminRepo.deactivateAdminById(adminUser._id);

    await this.superAdminRepo.deactivateNursesInvitedByAdmin(adminUser._id);

    return ServiceResponse.success(
      USER_MESSAGES.ADMIN_AND_NURSES_DEACTIVATED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  };

  async activateAdmin(data: ActivateAdminDTO) {
    const { adminId, superAdminId } = data;

    const isSuperAdmin =
      await this.superAdminRepo.existsByUserId(
        new Types.ObjectId(superAdminId)
      );

    if (!isSuperAdmin) {
      return ServiceResponse.failure(
        USER_MESSAGES.UNAUTHORIZED_ACTION,
        null,
        StatusCodes.FORBIDDEN
      );
    }

    const adminUser = await this.superAdminRepo.findAdminById(adminId);

    if (!adminUser) {
      return ServiceResponse.failure(
        USER_MESSAGES.USER_NOT_FOUND,
        null,
        StatusCodes.NOT_FOUND
      );
    }

    if (adminUser.userType !== UserType.ADMIN) {
      return ServiceResponse.failure(
        USER_MESSAGES.INVALID_USER_TYPE,
        null,
        StatusCodes.BAD_REQUEST
      );
    }

    await this.superAdminRepo.activateAdminById(adminUser._id);

    return ServiceResponse.success(
      USER_MESSAGES.ADMIN_ACTIVATED_SUCCESSFULLY,
      null,
      StatusCodes.OK
    );
  }

}