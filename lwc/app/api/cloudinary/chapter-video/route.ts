import { NextRequest, NextResponse } from "next/server";
import { cloudinary } from "@/lib/cloudinary";
import { currentUserId } from "@/lib/auth";
import { db } from "@/lib/db";

export async function DELETE(request: NextRequest) {
    try {
        const userId = await currentUserId();

        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const url = new URL(request.url);
        const publicId = url.searchParams.get("publicId");
        const courseId = url.searchParams.get("courseId");
        const chapterId = url.searchParams.get("chapterId");

        if (!publicId || !courseId || !chapterId) {
            return NextResponse.json(
                { error: "Public ID, course ID and chapter ID are required" },
                { status: 400 }
            );
        }

        const chapter = await db.chapter.findFirst({
            where: {
                id: chapterId,
                course: { id: courseId, userId },
            },
        });

        if (!chapter) {
            return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
        }

        if (chapter.videoUrl !== publicId) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: "video",
            invalidate: true,
        });

        if (result.result !== "ok" && result.result !== "not found") {
            throw new Error(`Failed to delete video: ${result.result}`);
        }

        return NextResponse.json({ message: "Video deleted successfully" }, { status: 200 });
    } catch (error) {
        console.error("[CHAPTER_VIDEO_DELETE]", error);
        return NextResponse.json({ error: "Failed to delete video" }, { status: 500 });
    }
}

export async function GET(request: NextRequest) {
    const userId = await currentUserId();

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const url = new URL(request.url);
    const publicId = url.searchParams.get("publicId");

    if (!publicId) {
        return NextResponse.json({ error: "Public ID is required" }, { status: 400 });
    }

    try {
        const resource = await cloudinary.api.resource(publicId, {
            resource_type: "video",
        });

        return NextResponse.json({
            status: "success",
            data: {
                publicId: resource.public_id,
                format: resource.format,
                duration: resource.duration,
                width: resource.width,
                height: resource.height,
                created_at: resource.created_at,
                secure_url: resource.secure_url,
            },
        });
    } catch (error: any) {
        if (error.http_code === 404) {
            return NextResponse.json({ error: "Video not found" }, { status: 404 });
        }

        console.error("[CHAPTER_VIDEO_GET]", error);
        return NextResponse.json(
            { error: "An error occurred while fetching video details" },
            { status: 500 }
        );
    }
}
