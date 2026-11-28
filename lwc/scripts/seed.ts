/**
 * Database seed: one free course (price = 0, every chapter free) and one
 * paid course (price > 0, only the first chapter is a free preview).
 *
 * Usage: npm run db:seed
 * For a full reset first: npm run db:reset
 *
 * The DATABASE_URL comes from `.env` (never hardcoded here).
 * The media files referenced by this seed live in `public/seed/courses/`;
 * `scripts/seed-media.ts` maps them to their Cloudinary public IDs and
 * `npm run media:upload` publishes those exact files to Cloudinary.
 */

import dotenv from "dotenv";
import path from "node:path";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import {
    PROJECT_ROOT,
    COURSE_MEDIA,
    assertLocalMedia,
} from "./seed-media.ts";

// Always load lwc/.env, even when node is launched from a parent directory.
dotenv.config({ path: path.join(PROJECT_ROOT, ".env") });

const database = new PrismaClient();

const CATEGORY_NAMES = [
    "Computer Science",
    "Music",
    "Fitness",
    "Photography",
    "Accounting",
    "Engineering",
    "Filming",
];

// Fixed IDs make the seed idempotent and give the two courses stable urls.
const FREE_COURSE_ID = "4zda4d6d-807t-4789-913a-k14ae4cb64j9";
const PAID_COURSE_ID = "8uha8u9d-048h-5738-373b-f12ae7cb34u5";

const resetCourses = async () => {
    // Delete children first: relationMode = "prisma" does not enforce
    // cascades at the database level for MongoDB.
    await database.userProgress.deleteMany({});
    await database.attachment.deleteMany({});
    await database.purchase.deleteMany({});
    await database.chapter.deleteMany({});
    await database.course.deleteMany({});

    console.log("Cleared existing courses and their related records.");
};

const seedCategories = async () => {
    const categoryIds = new Map<string, string>();

    for (const name of CATEGORY_NAMES) {
        const category = await database.category.upsert({
            where: { name },
            update: {},
            create: { name },
        });
        categoryIds.set(name, category.id);
    }

    return categoryIds;
};

const getTeacherId = async () => {
    if (process.env.SEED_TEACHER_ID) {
        const teacher = await database.user.findUnique({
            where: { id: process.env.SEED_TEACHER_ID },
        });

        if (!teacher) {
            throw new Error(
                `SEED_TEACHER_ID "${process.env.SEED_TEACHER_ID}" does not match any user.`
            );
        }

        return teacher.id;
    }

    const existingTeacher =
        (await database.user.findFirst({ where: { role: "ADMIN" } })) ??
        (await database.user.findFirst({}));

    if (existingTeacher) {
        return existingTeacher.id;
    }

    // No users yet: create a dedicated teacher so the seeded courses are
    // editable from the teacher dashboard.
    const email = process.env.SEED_TEACHER_EMAIL || "seed-teacher@lwc.local";
    const password =
        process.env.SEED_TEACHER_PASSWORD ||
        crypto.randomBytes(9).toString("base64url");

    const teacher = await database.user.create({
        data: {
            name: "Seed Teacher",
            email,
            emailVerified: new Date(),
            password: bcrypt.hashSync(password, 10),
            role: "ADMIN",
        },
    });

    console.log(`Created seed teacher: ${email} / ${password}`);
    return teacher.id;
};

const main = async () => {
    if (!process.env.DATABASE_URL) {
        throw new Error(
            "DATABASE_URL is not set. Add it to lwc/.env before running the seed."
        );
    }

    assertLocalMedia();

    await resetCourses();

    const categoryIds = await seedCategories();
    const userId = await getTeacherId();

    const freeVideoUrls = COURSE_MEDIA.freeCourse.videos.map((video) => video.publicId);
    const paidVideoUrls = COURSE_MEDIA.paidCourse.videos.map((video) => video.publicId);

    await database.course.create({
        data: {
            id: FREE_COURSE_ID,
            userId,
            title: "ReactJS Basics",
            description:
                "A free, beginner-friendly course covering React components, props and state. Every chapter is free.",
            imageUrl: COURSE_MEDIA.freeCourse.image.publicId,
            price: 0,
            isPublished: true,
            categoryId: categoryIds.get("Computer Science"),
            chapters: {
                create: [
                    {
                        title: "Components and JSX",
                        description:
                            "Understand reusable components and write UI with JSX.",
                        videoUrl: freeVideoUrls[0],
                        position: 1,
                        isPublished: true,
                        isFree: true,
                    },
                    {
                        title: "Props",
                        description:
                            "Pass data into components and compose reusable interfaces.",
                        videoUrl: freeVideoUrls[1],
                        position: 2,
                        isPublished: true,
                        isFree: true,
                    },
                    {
                        title: "State",
                        description:
                            "Manage local state and make your React components interactive.",
                        videoUrl: freeVideoUrls[2],
                        position: 3,
                        isPublished: true,
                        isFree: true,
                    },
                ],
            },
        },
    });

    await database.course.create({
        data: {
            id: PAID_COURSE_ID,
            userId,
            title: "Advanced NodeJS",
            description:
                "A paid deep dive into the Node.js runtime. The event loop lesson is a free preview; streams and worker threads unlock after enrollment.",
            imageUrl: COURSE_MEDIA.paidCourse.image.publicId,
            price: 49,
            isPublished: true,
            categoryId: categoryIds.get("Engineering"),
            chapters: {
                create: [
                    {
                        title: "Event Loop",
                        description:
                            "Explore the Node.js event loop and asynchronous execution.",
                        videoUrl: paidVideoUrls[0],
                        position: 1,
                        isPublished: true,
                        isFree: true,
                    },
                    {
                        title: "Streams",
                        description:
                            "Work with readable, writable and transform streams.",
                        videoUrl: paidVideoUrls[1],
                        position: 2,
                        isPublished: true,
                        isFree: false,
                    },
                    {
                        title: "Worker Threads",
                        description:
                            "Use worker threads for CPU-bound tasks and parallelism.",
                        videoUrl: paidVideoUrls[2],
                        position: 3,
                        isPublished: true,
                        isFree: false,
                    },
                ],
            },
        },
    });

    console.log("Seeded courses:");
    console.log(`  Free: ${FREE_COURSE_ID} -> ReactJS Basics (price 0, 3 free chapters)`);
    console.log(
        `  Paid: ${PAID_COURSE_ID} -> Advanced NodeJS (price 49, first chapter free preview)`
    );
    console.log(
        "Reminder: run `npm run media:upload` if these public IDs are not in Cloudinary yet."
    );
};

main()
    .catch((error) => {
        console.error("[SEED]", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await database.$disconnect();
    });
