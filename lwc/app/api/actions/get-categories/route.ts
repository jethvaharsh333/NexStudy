import { getCategories } from "@/actions/get-categories";
import { NextResponse } from "next/server";

export async function GET(_req: Request) {
    try {
        const categories = await getCategories();
        return NextResponse.json(categories, { status: 200 });
    } catch (error) {
        console.error("[GET_CATEGORIES]", error);
        return NextResponse.json(
            { error: "Failed to fetch categories" },
            { status: 500 }
        );
    }
}
