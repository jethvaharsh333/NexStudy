"use client";

import { CldUploadWidget, type CloudinaryUploadWidgetResults } from "next-cloudinary";
import { Loader2, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";

export interface AttachmentUpload {
    url: string;
    publicId: string;
    name: string;
}

interface FileUploadProps {
    onChange: (value: AttachmentUpload) => void;
}

export const FileUpload = ({ onChange }: FileUploadProps) => {
    const [isUploading, setIsUploading] = useState(false);
    const succeededRef = useRef(false);

    const handleSuccess = (result: CloudinaryUploadWidgetResults) => {
        succeededRef.current = true;

        if (result.event !== "success") {
            setIsUploading(false);
            return;
        }

        const info = result.info as {
            public_id?: string;
            secure_url?: string;
            original_filename?: string;
        } | undefined;

        const publicId = info?.public_id;
        const url = info?.secure_url;

        if (!publicId || !url) {
            toast.error("Upload failed: Cloudinary did not return a file URL");
            setIsUploading(false);
            return;
        }

        const name =
            info?.original_filename ||
            publicId.split("/").pop() ||
            "attachment";

        setIsUploading(false);
        onChange({ url, publicId, name });
    };

    return (
        <div className="flex flex-col items-center justify-center gap-2 rounded-md border border-dashed p-6">
            <CldUploadWidget
                signatureEndpoint="/api/cloudinary/sign"
                options={{
                    resourceType: "raw",
                    folder: "lwc/attachments",
                    maxFiles: 1,
                    maxRawFileSize: 20_000_000,
                }}
                onOpen={() => {
                    succeededRef.current = false;
                    setIsUploading(true);
                }}
                onClose={() => {
                    if (!succeededRef.current) setIsUploading(false);
                }}
                onError={() => {
                    succeededRef.current = false;
                    setIsUploading(false);
                    toast.error("File upload failed");
                }}
                onSuccess={handleSuccess}
            >
                {({ open, isLoading }) => (
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => open()}
                        disabled={isUploading || isLoading}
                    >
                        {isUploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        <UploadCloud className="h-4 w-4 mr-2" />
                        Choose a file
                    </Button>
                )}
            </CldUploadWidget>
            <p className="text-xs text-muted-foreground text-center">
                PDF, text, audio, video or images up to 20 MB
            </p>
        </div>
    );
};
