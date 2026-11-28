"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

interface ErrorProps {
    error: Error & { digest?: string };
    reset: () => void;
}

export default function ExploreCoursesError({ error, reset }: ErrorProps) {
    useEffect(() => {
        console.error(error);
    }, [error]);

    return (
        <div className="flex flex-col items-center justify-center gap-4 p-12 text-center">
            <h2 className="text-xl font-semibold">Could not load courses</h2>
            <p className="text-sm text-muted-foreground">
                Something went wrong while loading the courses. Please try again.
            </p>
            <Button onClick={reset}>Try again</Button>
        </div>
    );
}
