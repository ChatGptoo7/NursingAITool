import { Request, Response, NextFunction } from "express";
import JwtService from "../commanService/JWT/JwtService";
import { USER_MESSAGES } from "../constants/messages";
import { UserRepository } from "../api/authentication/UserRepository";
import { FileArray } from "express-fileupload";

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    email: string;
    role: string;
    permissions: string[];
  };
  files?: FileArray | null;
}

export const authMiddleware = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  let token = "";

  // Priority: cookie-based auth
  if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    res.status(401).json({
      success: false,
      message: USER_MESSAGES.INVALID_CREDENTIALS
    });
    return;
  }

  try {
    const decoded = JwtService.verifyAccessToken(token);

    if (!decoded.valid || !decoded.payload) {
      res.status(401).json({
        success: false,
        message: USER_MESSAGES.INVALID_CREDENTIALS
      });
      return;
    }

    const { userId, email, role, permissions } = decoded.payload;

    // DB is the single source of truth
    const userRepo = new UserRepository();
    const user = await userRepo.findActiveUserById(userId);
   console.log("user is : ", user);
    // if (!user) {
    //   res.status(403).json({
    //     success: false,
    //     message: USER_MESSAGES.ACCOUNT_DISABLED
    //   });
    //   return;
    // }

    req.user = {
      userId,
      email,
      role,
      permissions
    };

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: USER_MESSAGES.INVALID_CREDENTIALS
    });
  }
};