"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { CardWrapper } from "@/components/auth/card-wrapper";
import { BeatLoader } from "react-spinners";
import { newVerification } from "@/actions/new-verification";
import { useSearchParams } from "next/navigation";
import { FormError } from "@/components/form-error";
import { FormSuccess } from "@/components/form-success";

export const NewVerificationForm = () => {
    const [error, setError] = useState<string|undefined>();
    const [success, setSuccess] = useState<string|undefined>();

    const searchParams = useSearchParams();
    const token = searchParams.get("token");

    // State updates are async, so state alone cannot stop Strict Mode's second
    // effect run. Track the token we already started verifying with a ref.
    const attemptedTokenRef = useRef<string | null>(null);

    const onSubmit = useCallback(() => {
        if (!token) {
            setError("Missing Token!");
            toast.error("Missing Token!");
            return;
        }

        if (attemptedTokenRef.current === token) return;
        attemptedTokenRef.current = token;

        newVerification(token)
            .then((data) => {
                setSuccess(data.success);
                setError(data.error);
                if (data.success) {
                    toast.success(data.success);
                }
                if (data.error) {
                    toast.error(data.error);
                }
            })
            .catch(() => {
                const message = "Something went wrong!";
                setError(message);
                toast.error(message);
            });
    }, [token]);

    useEffect(() => {
        onSubmit();
    }, [onSubmit]);

    return(
        <CardWrapper
            headerLabel="Confirming your email"
            backButtonHref="/auth/login"
            backButtonLabel="Back to Login"
        >
            <div className="flex items-center w-full justify-center">
                {!success && !error && (
                    <BeatLoader/>
                )}
                <FormSuccess message={success} />
                {!success && (
                    <FormError message={error} />
                )}
            </div>
        </CardWrapper>
    )
}
