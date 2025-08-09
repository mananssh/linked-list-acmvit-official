import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { auth } from "@/auth"
import SignIn from "./components/SignIn";
import { SignOut } from "./components/SignOut";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Linked List ACM-VIT",
  description: "ACM-VIT's most memorable moments, captured in a linked list.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth()
  if (!session) {
    return (
      <html lang="en">
        <body className="h-dvh w-full flex flex-col gap-5 justify-center items-center">
          <div className="">
            Not authenticated
          </div>
          <SignIn />
        </body>
      </html>
    );
  }

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <SignOut />
        {children}
      </body>
    </html>
  );
}
