import { z } from "zod";
import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { NextResponse } from "next/server";

const attachmentSchema = z.object({
    url: z.string().min(1),
    publicId: z.string().min(1),
    name: z.string().min(1),
});

export async function POST(
    req: Request,
    { params }: { params: { courseId: string } }
) {
    try {
        const userId = await currentUserId();

        if (!userId) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const parsed = attachmentSchema.safeParse(await req.json());

        if (!parsed.success) {
            return NextResponse.json(
                { error: "Invalid attachment data" },
                { status: 400 }
            );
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

        await db.attachment.create({
            data: {
                ...parsed.data,
                courseId: params.courseId,
            },
        });

        const attachments = await db.attachment.findMany({
            where: {
                courseId: params.courseId,
            },
        });

        return NextResponse.json({ attachments });
    } catch (error) {
        console.error("[COURSE_ID_ATTACHMENTS]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
