import { PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { s3Client } from "./awsClient";
import { env } from "../../config/env";

export interface UploadFileInput {
  data: Buffer;
  mimetype: string;
  originalName: string;
}

export interface UploadFileResult {
  fileUrl: string;
  storedFileName: string;
}

export class AwsUploadService {

  // 🔹 helper to generate consistent filename
  private static buildStoredFileName(originalName: string): string {
    const timestamp = Date.now();

    const sanitizedName = originalName
      .replace(/ /g, "-")
      .replace(/[()%]/g, "")
      .replace(/%/g, "");

    const dotIndex = sanitizedName.lastIndexOf(".");

    const name =
      dotIndex !== -1
        ? sanitizedName.substring(0, dotIndex)
        : sanitizedName;

    const extension =
      dotIndex !== -1
        ? sanitizedName.substring(dotIndex)
        : "";

    return `${name}_${timestamp}${extension}`;
  }

  static async uploadFile(
    file: UploadFileInput
  ): Promise<UploadFileResult> {

    const storedFileName = this.buildStoredFileName(file.originalName);

    const filePath = `public/${file.mimetype}/${storedFileName}`;
    // const key = `${env.NODE_ENV}/${filePath}`;
    const key = `ai-nursing-staging/${env.NODE_ENV}/${filePath}`;


    await s3Client.send(
      new PutObjectCommand({
        Bucket: env.AWS_S3_BUCKET,
        Key: key,
        Body: file.data,
        ContentType: file.mimetype
      })
    );

    return {
      fileUrl: `https://${env.AWS_S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com/${key}`,
      storedFileName
    };
  }

  static async updateFile(
    file: UploadFileInput,
    existingUrl?: string
  ): Promise<UploadFileResult> {

    if (existingUrl) {
      const oldKey = existingUrl.split(".amazonaws.com/")[1];

      await s3Client.send(
        new DeleteObjectCommand({
          Bucket: env.AWS_S3_BUCKET,
          Key: oldKey
        })
      );
    }

    // reuse SAME logic as upload
    return this.uploadFile(file);
  };

  static async deleteFile(s3Key: string): Promise<void> {
    await s3Client.send(
      new DeleteObjectCommand({
        Bucket: env.AWS_S3_BUCKET,
        Key: s3Key
      })
    );
  }
}
