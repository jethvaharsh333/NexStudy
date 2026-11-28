"use client";

import * as z from "zod";
import axios from "axios";
import { CldUploadWidget, type CloudinaryUploadWidgetResults } from "next-cloudinary";
import { Button } from "@/components/ui/button";
import { CloudinaryImage } from "@/components/cloudinary-image";
import { ImageIcon, Loader2, Pencil, PlusCircle } from "lucide-react";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { Course } from "@prisma/client";

const formSchema = z.object({
    imageUrl: z.string().min(1, {
        message: "image is required"
    })
});

interface ImageFormProps {
    initialData: Course;
    courseId: string;
    onChange: (value: string) => void;
}

const ImageForm = ({ initialData, courseId, onChange }: ImageFormProps) => {
    const [isUploading, setIsUploading] = useState(false);
    const [imageUrl, setImageUrl] = useState(initialData.imageUrl);
    const preUrlRef = useRef(initialData.imageUrl);
    const patchInFlightRef = useRef(false);

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        const preUrl = preUrlRef.current;

        try {
            const { data } = await axios.patch(`/api/courses/${courseId}`, values);
            setImageUrl(data.imageUrl);
            onChange(data.imageUrl);
            preUrlRef.current = data.imageUrl;
            toast.success("Course updated");

            if (preUrl && preUrl !== data.imageUrl) {
                try {
                    await axios.delete("/api/image-cld-upload", {
                        params: { publicId: preUrl, courseId },
                    });
                } catch (error) {
                    console.warn("Old course image was not deleted", error);
                }
            }

            return true;
        } catch (error) {
            toast.error("Something went wrong");
            return false;
        }
    };

    const handleImageUpload = async (result: CloudinaryUploadWidgetResults) => {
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
            await onSubmit({ imageUrl: publicId });
        } finally {
            patchInFlightRef.current = false;
            setIsUploading(false);
        }
    };

    return (
        <>
            <div className="mt-6 border bg-slate-100 rounded-md p-4">
                <div className="font-medium flex items-center justify-between">
                    Course Image
                    <div>
                        <CldUploadWidget
                            signatureEndpoint="/api/cloudinary/sign"
                            options={{
                                resourceType: "image",
                                folder: "lwc/course-images",
                                maxFiles: 1,
                                clientAllowedFormats: ["jpg", "jpeg", "png", "webp"],
                                maxImageFileSize: 5_000_000,
                            }}
                            onOpen={() => setIsUploading(true)}
                            onClose={() => {
                                if (!patchInFlightRef.current) setIsUploading(false);
                            }}
                            onError={() => {
                                patchInFlightRef.current = false;
                                setIsUploading(false);
                                toast.error("Image upload failed");
                            }}
                            onSuccess={handleImageUpload}
                        >
                            {({ open, isLoading }) => (
                                <Button
                                    variant="ghost"
                                    onClick={() => open()}
                                    disabled={isUploading || isLoading}
                                >
                                    {isUploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    {imageUrl ? (
                                        <>
                                            <Pencil className="h-4 w-4 mr-2" />
                                            Edit image
                                        </>
                                    ) : (
                                        <>
                                            <PlusCircle className="h-4 w-4 mr-2" />
                                            Add an image
                                        </>
                                    )}
                                </Button>
                            )}
                        </CldUploadWidget>
                    </div>
                </div>
                <div className="pt-2">
                    {!imageUrl ? (
                        <div className="flex items-center justify-center h-64 bg-slate-200 rounded-md">
                            <ImageIcon className="h-10 w-10 text-slate-500" />
                        </div>
                    ) : (
                        <div className="relative aspect-video flex justify-center px-1">
                            <CloudinaryImage
                                width={500}
                                height={500}
                                src={imageUrl}
                                className="justify-center object-cover rounded-md w-full h-full"
                                alt="course image"
                            />
                        </div>
                    )}
                </div>
                <div className="text-xs text-muted-foreground mt-4">
                    16:9 aspect ratio recommended
                </div>
            </div>
        </>
    );
};

export default ImageForm;
