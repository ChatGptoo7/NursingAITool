import { body } from "express-validator";

export const createSuperAdminValidator = [
  body("name")
    .isString()
    .notEmpty(),

  body("email")
    .isEmail()
];

export const superAdminLoginValidator = [
  body("email").isEmail(),
  body("password").isString().notEmpty()
];

export const deactivateAdminValidator = [
  body("adminId")
    .isMongoId()
    .withMessage("Valid adminId is required"),
];

export const activateAdminValidator = [
  body("adminId")
    .isMongoId()
    .withMessage("Valid adminId is required"),
];

