import { Router } from "express";
import { SuperAdminRepository } from "../superAdmin/SuperAdminRepositry";
import { SuperAdminService } from "../superAdmin/SuperAdminService";
import { SuperAdminController } from "../superAdmin/SuperAdminController";
import { activateAdminValidator, createSuperAdminValidator, deactivateAdminValidator, superAdminLoginValidator } from "../superAdmin/validators/superAdmin.validator";
import { validateRequest } from "../../middleware/validateRequest";
import { EmailService } from "../../commanService/Email/EmailService";
import { encryptResponseMiddleware } from "../../middleware/encryptResponse.middleware";
import { authMiddleware } from "../../middleware/auth.middleware";

const SuperAdminRouter = Router();

const repo = new SuperAdminRepository();
const emailService = new EmailService();
const service = new SuperAdminService(repo, emailService);
const controller = new SuperAdminController(service);

SuperAdminRouter.post(
  "/",
  createSuperAdminValidator,
  validateRequest,
  controller.createSuperAdmin
);

SuperAdminRouter.post(
  "/login",
  superAdminLoginValidator,
  validateRequest,
  controller.login,
  encryptResponseMiddleware
);

SuperAdminRouter.post(
  "/deactivate-admin-user",
  authMiddleware,
  deactivateAdminValidator,
  validateRequest,
  controller.deactivateAdminAndNurses
);

SuperAdminRouter.post(
  "/activate-admin-user",
  authMiddleware,
  activateAdminValidator,
  validateRequest,
  controller.activateAdmin
);
export default SuperAdminRouter;
