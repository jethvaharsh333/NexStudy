import { Loader2 } from "lucide-react";
import { Button, ButtonProps } from "@/components/ui/button";

interface SubmitButtonProps extends ButtonProps {
    isPending?: boolean;
}

export const SubmitButton = ({
    isPending = false,
    disabled,
    children,
    ...props
}: SubmitButtonProps) => {
    return (
        <Button disabled={isPending || disabled} {...props}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {children}
        </Button>
    );
};
