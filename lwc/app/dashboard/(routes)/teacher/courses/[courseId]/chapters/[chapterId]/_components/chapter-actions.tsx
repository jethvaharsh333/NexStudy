"use client";

import { ConfirmModal } from "@/components/modals/confirm-modal";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { Loader2, Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

interface ChapterActionsProps{
    disabled: boolean;
    courseId: string;
    chapterId: string;
    isPublished: boolean;
    onPublishedChange: (published: boolean) => void; 
}

export const ChapterActions = ({chapterId, courseId, disabled, isPublished, onPublishedChange} : ChapterActionsProps) => {
    
    const router = useRouter();
    const [publishing, setPublishing] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [published, setPublished] = useState(isPublished);

    useEffect(() => {
        setPublished(isPublished);
      }, [isPublished]);

    const onClick = async () => {
        try{
            setPublishing(true);
            if(published){
                await axios.patch(`/api/courses/${courseId}/chapters/${chapterId}/unpublish`);
                toast.success("Chapter unpublished");
            }
            else{
                await axios.patch(`/api/courses/${courseId}/chapters/${chapterId}/publish`);
                toast.success("Chapter published");
                // router.replace("/dashboard/");
            }
            onPublishedChange(!published);
            setPublished(!published);
            // router.refresh();
        }
        catch{
            toast.error("Something went wrong");
        }
        finally{
            setPublishing(false);
        }
    }

    const onDelete = async() => {
        try{
            setDeleting(true);
            await axios.delete(`/api/courses/${courseId}/chapters/${chapterId}`);
            toast.success("Chapter deleted");
            router.refresh();
            router.push(`/dashboard/teacher/courses/${courseId}`);
        }
        catch(error){
            toast.error("Something went wrong");
        }
        finally{
            setDeleting(false);
        }
    }

    return(
        <div className="flex items-center gap-x-2">
            <Button onClick={onClick} disabled={disabled || publishing || deleting} variant="outline" size="sm">
                {publishing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {published ? "Unpublish" : "Publish"}
            </Button>
            <ConfirmModal onConfirm={onDelete}>
                <Button size="sm" disabled={publishing || deleting}>
                    {deleting ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                        <Trash className="h-4 w-4" />
                    )}
                </Button>
            </ConfirmModal>
        </div>
    );
}
