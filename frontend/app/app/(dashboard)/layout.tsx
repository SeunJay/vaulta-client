import AppSidebar from "@/layout/AppSidebar";

export default function DashboardLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <div className="flex min-h-screen">
            <AppSidebar />
            {children}
        </div>
    );
}
