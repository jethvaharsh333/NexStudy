"use client";

import type { ComponentProps } from "react";
import { CldImage } from "next-cloudinary";

export const CloudinaryImage = (props: ComponentProps<typeof CldImage>) => {
    return <CldImage {...props} />;
};
