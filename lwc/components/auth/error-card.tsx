import { CardWrapper } from "./card-wrapper";
import { FaExclamationTriangle } from "react-icons/fa";

interface ErrorCardProps {
    message?: string;
}

export const ErrorCard = ({ message = "Oops! Something went wrong!" }: ErrorCardProps) => {
    return(
        <CardWrapper
            headerLabel={message}
            backButtonHref="/auth/login"
            backButtonLabel="Back to Login"
        >
            <div className="w-full flex flex-col justify-center items-center gap-3 text-center">
                <FaExclamationTriangle className="text-destructive" />
                <p className="text-sm text-muted-foreground">{message}</p>
            </div>
        </CardWrapper>
    )
}
