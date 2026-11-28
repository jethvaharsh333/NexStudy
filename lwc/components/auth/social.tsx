"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEFAULT_LOGIN_REDIRECT } from "@/routes";

export const Social = () => {
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get("callbackUrl") || DEFAULT_LOGIN_REDIRECT;
    const [pendingProvider, setPendingProvider] = useState<
        "google" | "github" | null
    >(null);

    const onClick = async (provider: "google" | "github") => {
        if (pendingProvider) return;

        setPendingProvider(provider);

        const toastId = toast.loading(`Redirecting to ${provider}...`);

        try {
            await signIn(provider, { callbackUrl });
            toast.dismiss(toastId);
        } catch (error) {
            toast.dismiss(toastId);
            toast.error(`Could not sign in with ${provider}`);
            setPendingProvider(null);
        }
    };

    return (
        <div className="flex items-center w-full gap-x-2">
            <Button
                size="lg"
                className="w-full"
                variant="outline"
                disabled={!!pendingProvider}
                onClick={() => onClick("google")}
            >
                {pendingProvider === "google" ? (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                    <FcGoogle className="h-5 w-5" />
                )}
            </Button>
            <Button
                size="lg"
                className="w-full"
                variant="outline"
                disabled={!!pendingProvider}
                onClick={() => onClick("github")}
            >
                {pendingProvider === "github" ? (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                    <FaGithub className="h-5 w-5" />
                )}
            </Button>
        </div>
    );
};
