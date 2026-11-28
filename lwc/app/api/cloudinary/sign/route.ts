import { cloudinary } from "@/lib/cloudinary";
import { currentUserId } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
    const userId = await currentUserId();

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let body: { paramsToSign?: Record<string, unknown> };

    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
    }

    const paramsToSign = body.paramsToSign;

    if (!paramsToSign || typeof paramsToSign !== "object" || Array.isArray(paramsToSign)) {
        return NextResponse.json({ error: "paramsToSign is required" }, { status: 400 });
    }

    const timestamp = Number(paramsToSign.timestamp);

    if (!Number.isFinite(timestamp) || Math.abs(Math.floor(Date.now() / 1000) - timestamp) > 600) {
        return NextResponse.json({ error: "Invalid or expired timestamp" }, { status: 400 });
    }

    if (typeof paramsToSign.folder === "string" && !paramsToSign.folder.startsWith("lwc/")) {
        return NextResponse.json({ error: "Invalid upload folder" }, { status: 400 });
    }

    try {
        const signature = cloudinary.utils.api_sign_request(
            paramsToSign as Record<string, string | number>,
            process.env.CLOUDINARY_API_SECRET!
        );

        return NextResponse.json({ signature });
    } catch (error) {
        console.error("[CLOUDINARY_SIGN]", error);
        return NextResponse.json({ error: "Failed to sign upload" }, { status: 500 });
    }
}
