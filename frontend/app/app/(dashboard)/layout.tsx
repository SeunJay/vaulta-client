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
            {/* xl:pt-[32px] */}
            <main className="no-scrollbar h-auto w-full overflow-auto py-0 lg:px-[32px] xl:pt-[32px]">
                {/* <div className="sticky top-0 z-40 w-full bg-white xl:pt-[32px]"></div> */}
                <AppHeader />

                {children}
            </main>
        </div>
    );
}
