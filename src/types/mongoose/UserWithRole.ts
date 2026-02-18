import { Types } from "mongoose";
import { IUser } from "../../models/User";
import { PopulatedRole } from "./PopulatedRole";

export type UserWithRole = Omit<IUser, "roleId"> & {
  _id: Types.ObjectId;             
  roleId?: PopulatedRole | null;
};
