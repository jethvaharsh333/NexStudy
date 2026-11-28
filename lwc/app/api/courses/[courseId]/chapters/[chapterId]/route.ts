import { db } from "@/lib/db";
import { currentUserId } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function DELETE(
    req: Request,
    { params }: { params: { courseId: string, chapterId: string } }
){
    try{
        const userId= await currentUserId();

        if(!userId){
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const ownCourse = await db.course.findUnique({
            where: {
                id: params.courseId,
                userId
            }
        });

        if(!ownCourse){
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const chapter = await db.chapter.findUnique({
            where: {
                id: params.chapterId,
                courseId: params.courseId,
            }
        });

        if(!chapter){
            return new NextResponse("Not Found", { status: 404 });
        }

        const deletedChapter = await db.chapter.delete({
            where: {
                id: params.chapterId
            }
        });

        const publishedChaptersInCourse = await db.chapter.findMany({
            where: {
                courseId: params.courseId,
                isPublished: true,
            }
        });

        if(!publishedChaptersInCourse.length){
            await db.course.update({
                where: {
                    id: params.courseId,
                },
                data: {
                    isPublished: false,
                }
            })
        }

        return NextResponse.json(deletedChapter);
    }
    catch(error){
        console.log("[CHAPTER_ID_DELETE]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}

export async function PATCH(
    req: Request,
    { params }: { params: { courseId: string, chapterId: string } }
) {
    try{
        const userId= await currentUserId();
        const { isPublished, ...values } = await req.json();

        if(!userId){
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const ownCourse = await db.course.findUnique({
            where: {
                id: params.courseId,
                userId
            }
        });

        if(!ownCourse){
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const chapter = await db.chapter.update({
            where: {
                id: params.chapterId,
                courseId: params.courseId,
            },
            data: {
                ...values,
            }
        });

        return NextResponse.json(chapter);
    }
    catch(error){
        console.log("[COURSES_CHAPTER_ID]", error);
        return new NextResponse("Internal error", { status: 500 });
    }
}

export async function GET(
    req: Request,
    { params }: { params: { courseId: string; chapterId: string } }
  ) {
    try {
      const userId = await currentUserId();

      if(!userId){
        return new NextResponse("Unauthorized", { status: 401 });
    }
  
      const course = await db.course.findUnique({
        where: {
          id: params.courseId,
          userId,
        },
      });
  
      if (!course) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
  
      const chapter = await db.chapter.findUnique({
        where: {
          id: params.chapterId,
          courseId: params.courseId,
        },
      });
  
      if (!chapter) {
        return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
      }
  
      return NextResponse.json({ success: true, data: chapter }, { status: 200 });
    } catch (error) {
      console.error("[CHAPTER_GET_ERROR]", error);
      return NextResponse.json({ error: "Internal error" }, { status: 500 });
    }
  }