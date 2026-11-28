import { Categories } from "@/components/course-search/categories";
import { CoursesList } from "@/components/courses-list";
import { Skeleton } from "@/components/ui/skeleton";

export default function ExploreCoursesLoading() {
    return (
        <>
            <div className="px-6 pt-6 mb:mb-0 block">
                <Skeleton className="w-full md:w-[800px] h-10 rounded-full" />
            </div>
            <div className="p-6 space-y-4">
                <div>
                    <Categories items={[]} loading />
                </div>
                <div>
                    <CoursesList items={[]} loading />
                </div>
            </div>
        </>
    );
}
