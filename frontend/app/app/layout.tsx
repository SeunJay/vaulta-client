import type { Metadata } from "next";
import { Inter } from "next/font/google";

import ReduxProvider from "@/providers/ReduxProvider";
import ToastProvider from "@/providers/ToastProvider";
import ReactQueryProvider from "@/providers/ReactQueryProvider";

import { ThemeProvider } from "@/context/ThemeContext";

import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";

const inter = Inter({
    subsets: ["latin"],
    display: "swap",
    weight: ["400", "500", "600", "700", "800", "900"], // include desired weights
});

export const metadata: Metadata = {
    title: "Vaulta Business App",
    description: "Vaulta Business App",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className="no-scrollbar min-h-screen bg-white dark:bg-[#0C0E12]"
        >
            <body
                className={`${inter.className} no-scrollbar min-h-screen bg-white dark:bg-[#0d0e0e]`}
            >
                <div className="no-scrollbar mx-auto max-w-[1700px] border border-t-0 border-b-0 border-[#F5F5F5] bg-white dark:border-[#545252] dark:bg-[#0C0E12]">
                    <ToastProvider>
                        <ReduxProvider>
                            <ReactQueryProvider>
                                <ThemeProvider>
                                    <AuthProvider>{children}</AuthProvider>
                                </ThemeProvider>
                            </ReactQueryProvider>
                        </ReduxProvider>
                    </ToastProvider>
                </div>
            </body>
        </html>
    );
}
