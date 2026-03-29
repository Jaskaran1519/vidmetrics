import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { dark } from "@clerk/themes";
import ReduxProvider from "@/lib/ReduxProvider";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VidMetrics — YouTube Analytics Intelligence",
  description:
    "Analyze any YouTube channel's performance. Discover competitors, track metrics, and uncover viral content strategies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      appearance={{
        baseTheme: dark,
        variables: {
          colorPrimary: "#7c3aed",
          colorBackground: "#0f0a1a",
          colorInputBackground: "#1e1b4b",
          colorText: "white",
          colorTextOnPrimaryBackground: "white",
          colorTextSecondary: "#a1a1aa",
          colorInputText: "white",
        }
      }}
    >
      <html lang="en" className={`${inter.variable} h-full antialiased dark`} style={{ colorScheme: 'dark' }}>
        <body className="min-h-full flex flex-col">
          <ReduxProvider>{children}</ReduxProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
