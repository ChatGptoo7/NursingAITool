import { Request, Response, NextFunction } from "express";
import { SuperAdminService } from "../superAdmin/SuperAdminService";
import { handleServiceResponse } from "../../commanService/responseHandler/HandlerServiceResponse";
import { env } from "../../config/env";
import { AuthRequest } from "../../middleware/auth.middleware";

export class SuperAdminController {
  constructor(
    private readonly superAdminService: SuperAdminService
  ) { }

  createSuperAdmin = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { name, email } = req.body;

    const serviceResponse =
      await this.superAdminService.createSuperAdmin({
        name,
        email
      });

    handleServiceResponse(serviceResponse, res);
  };


  login = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const { email, password } = req.body;

    const serviceResponse =
      await this.superAdminService.login(email, password);

    if (!serviceResponse.success || !serviceResponse.responseObject) {
      handleServiceResponse(serviceResponse, res);
      return;
    }

    const { tokens, user } = serviceResponse.responseObject;
    const isProd = env.NODE_ENV === "production";

    res.cookie("accessToken", tokens.accessToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      maxAge: tokens.expiresIn * 1000
    });

    res.cookie("refreshToken", tokens.refreshToken, {
      httpOnly: true,
      secure: isProd,
      sameSite: isProd ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    handleServiceResponse(
      {
        ...serviceResponse,
        responseObject: { user }
      },
      res,
      next
    );
  };

  deactivateAdminAndNurses = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {
    const { adminId } = req.body;

    const superAdminId = req.user!.userId;

    const serviceResponse =
      await this.superAdminService.deactivateAdminAndNurses({
        adminId,
        superAdminId,
      });

    handleServiceResponse(serviceResponse, res);
  };


  activateAdmin = async (
    req: AuthRequest,
    res: Response
  ): Promise<void> => {
    const { adminId } = req.body;
    const superAdminId = req.user!.userId;

    const serviceResponse =
      await this.superAdminService.activateAdmin({
        adminId,
        superAdminId,
      });

    handleServiceResponse(serviceResponse, res);
  };
}
