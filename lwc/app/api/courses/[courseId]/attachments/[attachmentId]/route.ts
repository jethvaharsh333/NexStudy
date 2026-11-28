import { NextResponse } from "next/server";
import { cloudinary } from "@/lib/cloudinary";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";

export async function DELETE(
    req: Request,
    { params }: { params: { courseId: string, attachmentId: string } }
) {
    try {
        const userId = await currentUserId();

        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const courseOwner = await db.course.findUnique({
            where: {
                id: params.courseId,
                userId,
            },
        });

        if (!courseOwner) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const attachment = await db.attachment.findFirst({
            where: {
                id: params.attachmentId,
                courseId: params.courseId,
            },
        });

        if (!attachment) {
            return new NextResponse("Not found", { status: 404 });
        }

        if (attachment.publicId) {
            try {
                const result = await cloudinary.uploader.destroy(attachment.publicId, {
                    resource_type: "raw",
                    invalidate: true,
                });

                if (result.result !== "ok" && result.result !== "not found") {
                    console.warn("[ATTACHMENT_DELETE] Cloudinary result:", result.result);
                }
            } catch (error) {
                console.warn("[ATTACHMENT_DELETE] Failed to remove Cloudinary asset", error);
            }
        }

        await db.attachment.delete({
            where: {
                id: params.attachmentId,
            },
        });

        const attachments = await db.attachment.findMany({
            where: {
                courseId: params.courseId,
            },
        });

        return NextResponse.json({ attachments });
    } catch (error) {
        console.error("[ATTACHMENT_ID]", error);
        return new NextResponse("Internal error", { status: 500 });
    }
}
