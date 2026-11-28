import { NextResponse } from "next/server";

import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";

export async function DELETE(
    req: Request,
    { params }: { params: { courseId: string } }
){
    try{
        const userId= await currentUserId();

        if(!userId){
            return new NextResponse("Unauthorized", {status: 401});
        }

        const course = await db.course.findUnique({
            where: {
                id: params.courseId,
                userId: userId,
            },
            include: {
                chapters: true,
            },
        });

        if(!course){
            return new NextResponse("Not found", {status: 404});
        }

        const deletedCourse = await db.course.delete({
            where: {
                id: params.courseId,
            }
        });

        return NextResponse.json(deletedCourse);
    }
    catch(error){
        console.log("[COURSE_ID_DELETE]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}

export async function PATCH(
    req: Request,
    { params }: { params: { courseId: string } }
){
    try{
        const userId= await currentUserId();
        const values = await req.json();

        if(!userId){
            return new NextResponse("Unauthorized", {status: 401});
        }

        const course = await db.course.update({
            where: {
                id: params.courseId,
                userId,
            },
            data: {
                ...values,
            }
        });

        return NextResponse.json(course);
    }
    catch(error){
        console.log("[course_id:::]",error);
        return new NextResponse("Internal Error", {status: 500});
    }
}

// 6.24.34