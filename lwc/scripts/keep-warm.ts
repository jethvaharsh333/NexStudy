/**
 * Warm-up / keep-alive script.
 *
 * Usage: npm run keep:warm
 *
 * Loads lwc/.env.local first (then lwc/.env as a fallback) and pings the app's
 * safe GET routes once. Useful for waking a sleeping free-tier host and for
 * warming Next.js route handlers before real traffic arrives.
 *
 * Secrets are never sent anywhere. Only NEXT_PUBLIC_APP_URL is used to build
 * the request URLs; the other env keys are checked for presence only.
 */

import dotenv from "dotenv";
import path from "node:path";

const PROJECT_ROOT = path.resolve(import.meta.dirname, "..");

// .env.local wins because dotenv does not override already-set values.
dotenv.config({ path: path.join(PROJECT_ROOT, ".env.local") });
dotenv.config({ path: path.join(PROJECT_ROOT, ".env") });

const APP_URL = (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.APP_URL ||
    "http://localhost:3000"
).replace(/\/+$/, "");

const REQUEST_TIMEOUT_MS = 15_000;
const DELAY_BETWEEN_REQUESTS_MS = 150;

const ENV_KEYS = [
    "AUTH_SECRET",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
    "DATABASE_URL",
    "EMAIL_PASS",
    "EMAIL_USER",
    "GITHUB_CLIENT_ID",
    "GITHUB_CLIENT_SECRET",
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
    "NEXT_PUBLIC_APP_URL",
    "NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME",
    "NEXT_PUBLIC_TEACHER_ID",
    "RESEND_API_KEY",
    "STRIPE_API_KEY",
    "STRIPE_WEBHOOK_SECRET",
    "VERCEL_OIDC_TOKEN",
];

type WarmRoute = {
    path: string;
    /** 401/403/redirect is fine for routes that require a login cookie. */
    expectAuth?: boolean;
};

const PUBLIC_ROUTES: WarmRoute[] = [
    { path: "/" },
    { path: "/aboutus" },
    { path: "/contactus" },
    { path: "/services" },
    { path: "/server" },
    { path: "/explore-courses" },
    { path: "/auth/login" },
    { path: "/auth/register" },
    { path: "/auth/reset" },
    { path: "/auth/error" },
    { path: "/auth/new-password" },
    { path: "/auth/new-verification" },
    { path: "/api/actions/get-categories" },
    { path: "/api/auth/providers" },
    { path: "/api/auth/session" },
    { path: "/api/auth/csrf" },
];

const AUTH_TOLERANT_ROUTES: WarmRoute[] = [
    { path: "/api/actions/get-analytics", expectAuth: true },
    { path: "/api/actions/get-course", expectAuth: true },
    { path: "/api/actions/get-courses", expectAuth: true },
    { path: "/api/actions/get-dashboard-courses", expectAuth: true },
    { path: "/api/actions/get-teacher-chapter", expectAuth: true },
    { path: "/api/actions/get-teacher-courses", expectAuth: true },
    { path: "/api/admin", expectAuth: true },
    { path: "/api/courses", expectAuth: true },
    { path: "/dashboard", expectAuth: true },
    { path: "/profile", expectAuth: true },
    { path: "/settings", expectAuth: true },
    { path: "/admin", expectAuth: true },
    { path: "/dashboard/teacher/analytics", expectAuth: true },
    { path: "/dashboard/teacher/courses", expectAuth: true },
];

const ACCEPTED_UNAUTHENTICATED_STATUSES = new Set([302, 307, 401, 403]);

const ping = async (route: WarmRoute): Promise<boolean> => {
    const startedAt = Date.now();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
        const response = await fetch(`${APP_URL}${route.path}`, {
            method: "GET",
            redirect: "manual",
            signal: controller.signal,
            headers: {
                "user-agent": "NexStudy-Keep-Warm/1.0",
                "x-keep-warm": "true",
            },
        });

        const duration = Date.now() - startedAt;
        const expectedUnauthenticated = Boolean(
            route.expectAuth &&
                ACCEPTED_UNAUTHENTICATED_STATUSES.has(response.status)
        );
        const ok = response.ok || expectedUnauthenticated;
        const note = expectedUnauthenticated ? " (expected without login)" : "";

        console.log(
            `  ${ok ? "✓" : "✗"} ${route.path.padEnd(48)} ${response.status} ${duration}ms${note}`
        );

        return ok;
    } catch (error) {
        const duration = Date.now() - startedAt;
        const message =
            error instanceof Error && error.name === "AbortError"
                ? `timeout after ${REQUEST_TIMEOUT_MS}ms`
                : error instanceof Error
                  ? error.message
                  : String(error);

        console.log(`  ✗ ${route.path.padEnd(48)} ERROR ${duration}ms ${message}`);
        return false;
    } finally {
        clearTimeout(timeout);
    }
};

const main = async () => {
    const present = ENV_KEYS.filter((key) => Boolean(process.env[key])).length;

    console.log(`[KEEP_WARM] Target: ${APP_URL}`);
    console.log(
        `[KEEP_WARM] Env keys loaded: ${present}/${ENV_KEYS.length} (values hidden)`
    );
    console.log("[KEEP_WARM] Pinging safe GET routes...\n");

    const routes = [...PUBLIC_ROUTES, ...AUTH_TOLERANT_ROUTES];
    let succeeded = 0;
    let failed = 0;

    for (const route of routes) {
        const ok = await ping(route);
        if (ok) succeeded += 1;
        else failed += 1;

        await new Promise((resolve) =>
            setTimeout(resolve, DELAY_BETWEEN_REQUESTS_MS)
        );
    }

    console.log(
        `\n[KEEP_WARM] Done. ${succeeded} ok, ${failed} failed out of ${routes.length} routes.`
    );

    if (failed > 0) {
        process.exitCode = 1;
    }
};

main().catch((error) => {
    console.error("[KEEP_WARM]", error);
    process.exitCode = 1;
});
