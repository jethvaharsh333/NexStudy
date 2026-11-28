"use client";

import * as z from "zod";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Loader2, Pencil, PlusCircle, VideoIcon } from "lucide-react";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { Chapter } from "@prisma/client";
import {
    CldUploadWidget,
    CldVideoPlayer,
    type CloudinaryUploadWidgetResults,
} from "next-cloudinary";

interface ChapterVideoFormProps {
    initialData: Chapter;
    courseId: string;
    chapterId: string;
    onChange: (value: string) => void;
}

const formSchema = z.object({
    videoUrl: z.string().min(1),
});

export const ChapterVideoForm = ({
    initialData,
    courseId,
    chapterId,
    onChange,
}: ChapterVideoFormProps) => {
    const [isUploading, setIsUploading] = useState(false);
    const [videoUrl, setVideoUrl] = useState(initialData.videoUrl);
    const preVideoUrlRef = useRef(initialData.videoUrl);
    const patchInFlightRef = useRef(false);

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        const preVideoUrl = preVideoUrlRef.current;

        try {
            const { data } = await axios.patch(
                `/api/courses/${courseId}/chapters/${chapterId}`,
                values
            );

            setVideoUrl(data.videoUrl);
            onChange(data.videoUrl);
            preVideoUrlRef.current = data.videoUrl;

            if (preVideoUrl && preVideoUrl !== data.videoUrl) {
                try {
                    await axios.delete("/api/cloudinary/chapter-video", {
                        params: {
                            publicId: preVideoUrl,
                            courseId,
                            chapterId,
                        },
                    });
                } catch (error) {
                    console.warn("Old chapter video was not deleted", error);
                }
            }

            return true;
        } catch (error) {
            toast.error("Something went wrong");
            return false;
        }
    };

    const handleVideoUpload = async (result: CloudinaryUploadWidgetResults) => {
        patchInFlightRef.current = true;

        if (result.event !== "success") {
            patchInFlightRef.current = false;
            setIsUploading(false);
            return;
        }

        const info = result.info as { public_id?: string } | undefined;
        const publicId = info?.public_id;

        if (!publicId) {
            toast.error("Upload failed: no public ID returned");
            patchInFlightRef.current = false;
            setIsUploading(false);
            return;
        }

        try {
            await onSubmit({ videoUrl: publicId });
        } finally {
            patchInFlightRef.current = false;
            setIsUploading(false);
        }
    };

    return (
        <div className="mt-6 border bg-slate-100 rounded-md p-4">
            <div className="font-medium flex items-center justify-between">
                Course Video
                <div>
                    <CldUploadWidget
                        signatureEndpoint="/api/cloudinary/sign"
                        options={{
                            resourceType: "video",
                            folder: "lwc/chapter-videos",
                            maxFiles: 1,
                            clientAllowedFormats: ["mp4", "webm", "mov"],
                            maxVideoFileSize: 100_000_000,
                        }}
                        onOpen={() => setIsUploading(true)}
                        onClose={() => {
                            if (!patchInFlightRef.current) setIsUploading(false);
                        }}
                        onError={() => {
                            patchInFlightRef.current = false;
                            setIsUploading(false);
                            toast.error("Video upload failed");
                        }}
                        onSuccess={handleVideoUpload}
                    >
                        {({ open, isLoading }) => (
                            <Button
                                variant="ghost"
                                onClick={() => open()}
                                disabled={isUploading || isLoading}
                            >
                                {isUploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {videoUrl ? (
                                    <>
                                        <Pencil className="h-4 w-4 mr-2" />
                                        Edit Video
                                    </>
                                ) : (
                                    <>
                                        <PlusCircle className="h-4 w-4 mr-2" />
                                        Add a Video
                                    </>
                                )}
                            </Button>
                        )}
                    </CldUploadWidget>
                </div>
            </div>
            <div className="pt-2">
                {!videoUrl ? (
                    <div className="flex items-center justify-center h-64 bg-slate-200 rounded-md">
                        <VideoIcon className="h-10 w-10 text-slate-500" />
                    </div>
                ) : (
                    <div className="relative aspect-video flex justify-center px-1">
                        <CldVideoPlayer
                            key={videoUrl}
                            src={videoUrl}
                            className="justify-center object-cover w-full h-full rounded-lg shadow-md"
                            preload="auto"
                            showJumpControls
                            colors={{
                                accent: "#2563EB",
                                base: "#000000",
                                text: "#FFFFFF",
                            }}
                        />
                    </div>
                )}
            </div>
            <div className="text-xs text-muted-foreground mt-4">
                16:9 aspect ratio recommended
            </div>
        </div>
    );
};
