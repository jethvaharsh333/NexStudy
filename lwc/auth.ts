import NextAuth from "next-auth";
import authConfig from "@/auth.config";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "@/lib/db";
import { getUserByEmail, getUserById } from "@/data/user";
import { UserRole } from "@prisma/client";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { LoginSchema } from "@/schemas";

import { getTwoFactorConfirmationByUserId } from "@/data/two-factor-confirmation";
import { getAccountByUserId } from "./data/account";

export const { auth, handlers, signIn, signOut, } = NextAuth({
    pages: {
        signIn: "/auth/login",
        error: "/auth/error",
    },
    events: {
        async linkAccount ( {user} ) {
            await db.user.update({
                where: {
                    id: user.id
                },
                data: {
                    emailVerified: new Date(),
                }
            })
        }
    },
    callbacks: {
        async signIn({ user, account}) {
            // Allow Oauth without email verification
            if(account?.provider !== "credentials") return true;
            
            const existingUser = await getUserById(user.id);

            // Prevent sign in without email verification
            if(!existingUser?.emailVerified) return false;

            if(existingUser.isTwoFactorEnabled){
                const twoFactorConfirmation = await getTwoFactorConfirmationByUserId(existingUser.id);

                if(!twoFactorConfirmation) return false;

                // Delete 2 Factor confirmation for next sign in
                await db.twoFactorConfirmation.delete({
                    where: {
                        id: twoFactorConfirmation.id
                    }
                })
            }

            return true;
        },
        async session({ token, session }){
            if(token.sub && session.user){
                session.user.id = token.sub;
            }

            if(token.role && session.user){
                session.user.role = token.role as UserRole;
            }

            if(session.user){
                session.user.isTwoFactorEnabled = token.isTwoFactorEnabled as boolean;
            }

            if(session.user){
                
                session.user.name = token.name;
                session.user.email = token.email ?? "";
                session.user.isOAuth = token.isOAuth as boolean;
                // console.log("SESSION\n",session.user,"\n\n");
            }

            return session;
        },
        async jwt({ token }) {
            if(!token.sub) return token;
            
            const existingUser = await getUserById(token.sub);
            if(!existingUser) return token;

            const existingAccount = await getAccountByUserId(existingUser.id);
            token.isOAuth = !!existingAccount;

            
            token.name = existingUser.name;
            token.email = existingUser.email;
            token.role = existingUser.role;
            token.isTwoFactorEnabled = existingUser.isTwoFactorEnabled;
            // console.log("TOKEN\n",token,"\n\n");

            return token;
        }
    },
    adapter: PrismaAdapter(db),
    session: { strategy: "jwt" },
    providers: [
        ...authConfig.providers,
        Credentials({
            async authorize(credentials) {
                const validatedFields = LoginSchema.safeParse(credentials);

                if (validatedFields.success) {
                    const { email, password } = validatedFields.data;

                    const user = await getUserByEmail(email);
                    if (!user || !user.password) return null;

                    const passwordMatches = await bcrypt.compare(
                        password,
                        user.password
                    );

                    if (passwordMatches) return user;
                }

                return null;
            }
        }),
    ],
});