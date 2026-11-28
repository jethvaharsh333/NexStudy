import { Categories } from "@/components/course-search/categories";
import { SearchInput } from "@/components/search-input";
import { CoursesList } from "@/components/courses-list";
import { getCategories } from "@/actions/get-categories";
import { getCourses } from "@/actions/get-courses";
import { currentUserId } from "@/lib/auth";

interface ExploreCourseProps {
    searchParams: {
        title?: string;
        categoryId?: string;
    };
}

const ExploreCourse = async ({ searchParams }: ExploreCourseProps) => {
    const userId = await currentUserId();

    const [categories, courses] = await Promise.all([
        getCategories(),
        getCourses({
            userId,
            title: searchParams.title,
            categoryId: searchParams.categoryId,
        }),
    ]);

    return (
        <>
            <div className="px-6 pt-6  mb:mb-0 block">
                <SearchInput/>
            </div>
            <div className="p-6 space-y-4">
                <div>
                    <Categories items={categories} loading={false} />
                </div>
                <div>
                    <CoursesList items={courses} loading={false} />
                </div>
            </div>
        </>
    );
}

export default ExploreCourse;
