import AppHeader from "@/layout/AppHeader";
import AppSidebar from "@/layout/AppSidebar";

export default function DashboardLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <div className="flex min-h-screen">
            <AppSidebar />
            <main className="scrollbar-hide h-auto w-full overflow-auto py-0 lg:px-[32px] xl:pt-[32px]">
                <AppHeader />
                {children}
            </main>
        </div>
    );
}
