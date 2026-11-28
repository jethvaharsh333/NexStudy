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

        if (!publicId || !courseId) {
            return NextResponse.json(
                { error: "Public ID and course ID are required" },
                { status: 400 }
            );
        }

        const course = await db.course.findUnique({
            where: { id: courseId, userId },
        });

        if (!course) {
            return NextResponse.json({ error: "Course not found" }, { status: 404 });
        }

        if (course.imageUrl !== publicId) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const result = await cloudinary.uploader.destroy(publicId, {
            resource_type: "image",
            invalidate: true,
        });

        if (result.result !== "ok" && result.result !== "not found") {
            throw new Error(`Failed to delete image: ${result.result}`);
        }

        return NextResponse.json({ message: "Image deleted successfully" }, { status: 200 });
    } catch (error) {
        console.error("[IMAGE_CLD_UPLOAD_DELETE]", error);
        return NextResponse.json({ error: "Failed to delete image" }, { status: 500 });
    }
}
