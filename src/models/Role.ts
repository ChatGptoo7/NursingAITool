import { Schema, model, Types } from "mongoose";

export type RoleType = "admin" | "systemuser";
export interface IRole {
  name: string;
  permissions: string[];
  roleType: RoleType;
  createdByAdminId: Types.ObjectId;

  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const roleSchema = new Schema<IRole>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    permissions: {
      type: [String],
      required: true,
      default: []
    },
    roleType: {
      type: String,
      enum: ["admin", "systemuser"],
      required: true
    },
    createdByAdminId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);


roleSchema.index(
  { createdByAdminId: 1, name: 1 },
  { unique: true }
);


export const RoleModel = model<IRole>("Role", roleSchema);
