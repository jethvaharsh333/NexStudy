import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "next-auth/react";
import { auth } from "@/auth";
import ToastProvider from "@/components/providers/toaster-provider";
import { ConfettiProvider } from "@/components/providers/confetti-provider";

//const inter = Inter({ subsets: ["latin"] });
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})
export const metadata: Metadata = {
  title: "NexStudy",
  description: "Elearning platform",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    // <!DOCTYPE html>
    <SessionProvider session={session}>
      <html lang="en"
      suppressHydrationWarning={true}
      
      className={`${inter.variable}`}>        
        <body className={inter.className}>
          <ConfettiProvider/>
          <ToastProvider/>  
          {children}
        </body>
      </html>
    </SessionProvider>
  );
}