"use client";

import { CheckCircle, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useConfettiStore } from "@/hooks/use-confetti-store";
import { useState } from "react";
import toast from "react-hot-toast";
import axios from "axios";

interface CourseProgressButtonProps{
    chapterId: string;
    courseId: string;
    isCompleted?: boolean;
    nextChapterId?: string;
}

export const CourseProgressButton = ({
    chapterId,
    courseId,
    isCompleted,
    nextChapterId
} : CourseProgressButtonProps) => {
    const router = useRouter();
    const confetti = useConfettiStore();
    const [isLoading, setIsLoading] = useState(false);

    const onClick = async() => {
        try{
            setIsLoading(true);

            await axios.put(`/api/courses/${courseId}/chapters/${chapterId}/progress`, {
                isCompleted: !isCompleted
            });

            if(!isCompleted && !nextChapterId){
                confetti.onOpen();
            }

            if(!isCompleted && nextChapterId){
                router.push(`/courses/${courseId}/chapters/${nextChapterId}`)
            }

            toast.success("Progress updated");
            router.refresh();
        }
        catch(error){
            toast.error("Something went wrong");
        }
        finally{
            setIsLoading(false);
        }
    }

    const Icon = isCompleted ? XCircle : CheckCircle;

    return(
        <Button 
            onClick={onClick} 
            disabled={isLoading}
            type="button" 
            variant={isCompleted ? "outline" : "success"} 
            className="w-full md:w-auto"
        >
            {isCompleted ? "Not Completed" : "Mark as complete"}
            {isLoading ? (
                <Loader2 className="h-4 w-4 ml-2 animate-spin" />
            ) : (
                <Icon className="h-4 w-4 ml-2" />
            )}
        </Button>
    )
}