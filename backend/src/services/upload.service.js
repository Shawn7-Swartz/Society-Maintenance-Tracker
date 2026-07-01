import { v2 as cloudinary } from "cloudinary";

import { env } from "../config/env.js";

const isCloudinaryConfigured =
  env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret;

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret
  });
}

export async function uploadComplaintPhoto(file) {
  if (!file) return null;

  if (!isCloudinaryConfigured) {
    const error = new Error("Cloudinary credentials are required for photo uploads");
    error.statusCode = 503;
    throw error;
  }

  const base64 = file.buffer.toString("base64");
  const dataUri = `data:${file.mimetype};base64,${base64}`;

  const result = await cloudinary.uploader.upload(dataUri, {
    folder: "society-maintenance-tracker/complaints",
    resource_type: "image"
  });

  return result.secure_url;
}
