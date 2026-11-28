/**
 * Publish the local seed media to Cloudinary using the same public IDs
 * that `scripts/seed.ts` writes into the database.
 *
 * Usage: npm run media:upload
 *
 * Requires NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and
 * CLOUDINARY_API_SECRET in `.env`.
 */

import dotenv from "dotenv";
import path from "node:path";
import { v2 as cloudinary } from "cloudinary";
import {
    PROJECT_ROOT,
    MEDIA_FILES,
    getLocalFilePath,
    assertLocalMedia,
} from "./seed-media.ts";

// Always load lwc/.env, even when node is launched from a parent directory.
dotenv.config({ path: path.join(PROJECT_ROOT, ".env") });

const requiredEnvVars = [
    "NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
];

async function main() {
    const missingEnvVars = requiredEnvVars.filter(
        (name) => !process.env[name]
    );

    if (missingEnvVars.length > 0) {
        throw new Error(
            `Missing Cloudinary env vars: ${missingEnvVars.join(", ")}`
        );
    }

    assertLocalMedia();

    cloudinary.config({
        cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true,
    });

    console.log(
        `Uploading seed media to cloud "${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}"...`
    );

    for (const [key, media] of Object.entries(MEDIA_FILES)) {
        const result = await cloudinary.uploader.upload(
            getLocalFilePath(media.localPath),
            {
                public_id: media.publicId,
                resource_type: media.resourceType,
                overwrite: true,
                invalidate: true,
            }
        );

        console.log(
            `${key}: ${media.localPath} -> ${media.publicId} (${result.secure_url})`
        );
    }

    console.log("Done. The seed already points at these public IDs.");
}

main()
    .catch((error) => {
        console.error("[UPLOAD_SEED_MEDIA]", error);
        process.exitCode = 1;
    });
