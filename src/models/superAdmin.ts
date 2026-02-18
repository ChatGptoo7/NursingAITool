import { Schema, model,Types } from "mongoose";

export interface ISuperAdmin {
  name: string;
  email: string;
  password: string;
  type: string;
  createdAt: Date;
  updatedAt: Date;
}

export type SuperAdminDocument = ISuperAdmin & {
  _id: Types.ObjectId;
};

const superAdminSchema = new Schema<ISuperAdmin>(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true
    },
    password: {
      type: String,
      required: true,
      select: false
    },

    type: {
      type: String,
      required: true
    }
  },
  {
    timestamps: true
  }
);


superAdminSchema.index({ email: 1 }, { unique: true });


export const SuperAdmin = model<ISuperAdmin>(
  "SuperAdmin",
  superAdminSchema
);
