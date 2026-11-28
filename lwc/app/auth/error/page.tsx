import { ErrorCard } from "@/components/auth/error-card";

const errorMessages: Record<string, string> = {
    OAuthAccountNotLinked: "Email already in use with a different provider!",
    Configuration: "Authentication is not configured correctly!",
    AccessDenied: "You do not have access to sign in!",
    Verification: "The sign-in link is invalid or has expired!",
    CredentialsSignin: "Invalid credentials!",
};

interface AuthErrorPageProps {
    searchParams: { error?: string };
}

const AuthErrorPage = ({ searchParams }: AuthErrorPageProps) => {
    const message = searchParams.error
        ? errorMessages[searchParams.error] || "Oops! Something went wrong!"
        : "Oops! Something went wrong!";

    return (
        <div>
            <ErrorCard message={message} />
        </div>
    );
}

export default AuthErrorPage;
