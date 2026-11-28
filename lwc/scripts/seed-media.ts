/**
 * Media used by the database seed.
 *
 * The files live in `public/seed/courses/` so they can always be inspected locally.
 * The `publicId` values are what we write to `Course.imageUrl` and
 * `Chapter.videoUrl`, because the app renders those fields with
 * next-cloudinary (CldImage / CldVideoPlayer).
 *
 * Run `npm run media:upload` once to publish these exact local files to
 * Cloudinary under the matching public IDs. Re-uploading is safe: the
 * uploader overwrites the same public IDs.
 *
 * Each chapter gets its own public ID so replacing or deleting one chapter
 * video never removes a video used by another chapter.
 */

import fs from "node:fs";
import path from "node:path";

// Resolved from this file, so the scripts work from any working directory.
export const PROJECT_ROOT = path.resolve(import.meta.dirname, "..");

export const CLOUD_FOLDER = "lwc-seed";

const REACT_BASICS_DIR = "/seed/courses/ReactBasics";
const ADVANCED_NODEJS_DIR = "/seed/courses/AdvancedNodeJS";

export const MEDIA_FILES = {
    freeCourseCover: {
        localPath: `${REACT_BASICS_DIR}/reactjs-basics-cover.png`,
        publicId: `${CLOUD_FOLDER}/reactjs-basics-cover`,
        resourceType: "image",
    },
    paidCourseCover: {
        localPath: `${ADVANCED_NODEJS_DIR}/advanced-nodejs-cover.png`,
        publicId: `${CLOUD_FOLDER}/advanced-nodejs-cover`,
        resourceType: "image",
    },
    freeLesson1: {
        localPath: `${REACT_BASICS_DIR}/01-components-and-jsx.mp4`,
        publicId: `${CLOUD_FOLDER}/react-basics-01-components-and-jsx`,
        resourceType: "video",
    },
    freeLesson2: {
        localPath: `${REACT_BASICS_DIR}/02-props.mp4`,
        publicId: `${CLOUD_FOLDER}/react-basics-02-props`,
        resourceType: "video",
    },
    freeLesson3: {
        localPath: `${REACT_BASICS_DIR}/03-state.mp4`,
        publicId: `${CLOUD_FOLDER}/react-basics-03-state`,
        resourceType: "video",
    },
    paidLesson1: {
        localPath: `${ADVANCED_NODEJS_DIR}/01-event-loop.mp4`,
        publicId: `${CLOUD_FOLDER}/advanced-nodejs-01-event-loop`,
        resourceType: "video",
    },
    paidLesson2: {
        localPath: `${ADVANCED_NODEJS_DIR}/02-streams.mp4`,
        publicId: `${CLOUD_FOLDER}/advanced-nodejs-02-streams`,
        resourceType: "video",
    },
    paidLesson3: {
        localPath: `${ADVANCED_NODEJS_DIR}/03-worker-threads.mp4`,
        publicId: `${CLOUD_FOLDER}/advanced-nodejs-03-worker-threads`,
        resourceType: "video",
    },
} as const;

export const COURSE_MEDIA = {
    freeCourse: {
        image: MEDIA_FILES.freeCourseCover,
        videos: [
            MEDIA_FILES.freeLesson1,
            MEDIA_FILES.freeLesson2,
            MEDIA_FILES.freeLesson3,
        ],
    },
    paidCourse: {
        image: MEDIA_FILES.paidCourseCover,
        videos: [
            MEDIA_FILES.paidLesson1,
            MEDIA_FILES.paidLesson2,
            MEDIA_FILES.paidLesson3,
        ],
    },
} as const;

export const getLocalFilePath = (localPath: string) =>
    path.join(PROJECT_ROOT, "public", localPath.replace(/^\/+/, ""));

export const assertLocalMedia = () => {
    for (const media of Object.values(MEDIA_FILES)) {
        const filePath = getLocalFilePath(media.localPath);
        if (!fs.existsSync(filePath)) {
            throw new Error(`Seed media is missing: ${filePath}`);
        }
    }
};
