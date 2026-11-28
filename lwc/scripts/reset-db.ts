/**
 * Full database reset.
 *
 * Usage: npm run db:reset
 *
 * This permanently deletes every record from every collection in the
 * MongoDB database configured by lwc/.env. It does not delete Cloudinary
 * assets; `npm run media:upload` overwrites the seed public IDs.
 *
 * Recommended order:
 *   1. npm run db:reset
 *   2. npm run media:upload
 *   3. npm run db:seed
 */

import dotenv from "dotenv";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { PROJECT_ROOT } from "./seed-media.ts";

// Always load lwc/.env, even when node is launched from a parent directory.
dotenv.config({ path: path.join(PROJECT_ROOT, ".env") });

const database = new PrismaClient();

const main = async () => {
    if (!process.env.DATABASE_URL) {
        throw new Error(
            "DATABASE_URL is not set. Add it to lwc/.env before resetting the database."
        );
    }

    console.warn(
        "Resetting the full database. All users, courses, purchases, progress and tokens will be deleted."
    );

    // relationMode = "prisma" does not enforce cascades in MongoDB, so delete
    // dependent collections before the collections they reference.
    const deleted = {
        userProgress: await database.userProgress.deleteMany({}),
        purchase: await database.purchase.deleteMany({}),
        attachment: await database.attachment.deleteMany({}),
        chapter: await database.chapter.deleteMany({}),
        course: await database.course.deleteMany({}),
        category: await database.category.deleteMany({}),
        twoFactorConfirmation: await database.twoFactorConfirmation.deleteMany({}),
        account: await database.account.deleteMany({}),
        stripeCustomer: await database.stripeCustomer.deleteMany({}),
        verificationToken: await database.verificationToken.deleteMany({}),
        passwordResetToken: await database.passwordResetToken.deleteMany({}),
        twoFactorToken: await database.twoFactorToken.deleteMany({}),
        board: await database.board.deleteMany({}),
        user: await database.user.deleteMany({}),
    };

    for (const [collection, result] of Object.entries(deleted)) {
        console.log(`  ${collection}: ${result.count} deleted`);
    }

    console.log("Full database reset complete.");
};

main()
    .catch((error) => {
        console.error("[RESET_DB]", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await database.$disconnect();
    });
