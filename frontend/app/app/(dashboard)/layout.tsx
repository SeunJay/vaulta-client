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
            <main className="no-scrollbar h-auto w-full overflow-auto bg-[#FDFDFD] py-0 lg:px-[32px] xl:pt-[32px] dark:bg-[#13161B]">
                {/* <div className="sticky top-0 z-40 w-full bg-white xl:pt-[32px]"></div> */}
                <AppHeader />

                {children}
            </main>
        </div>
    );
}
