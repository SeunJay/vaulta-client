import Image from "next/image";

import vaultaLogo from "../../public/images/vaulta-logo.png";
import AuthBackgroundSlider from "@/components/auth/AuthBackgroundSlider";

export default function AuthenticationLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const currentYear = new Date().getFullYear();

    return (
        <div className="flex h-auto w-full gap-4 bg-[#fff] px-3 py-5 lg:h-screen lg:bg-[#0A0D12] xl:h-screen">
            <div className="mx-auto flex h-full w-full items-center gap-5 lg:w-[97%] lg:gap-0 xl:w-[90%] xl:gap-5">
                <section className="mt-2 hidden h-[90%] w-[50%] overflow-hidden rounded-3xl lg:block lg:h-[97%] xl:h-[90%] 2xl:h-[91%]">
                    <AuthBackgroundSlider />
                </section>

                {/* Form Section */}
                <div className="mt-2 flex h-auto w-full flex-col overflow-hidden rounded-3xl bg-[#fff] px-[10px] pt-0 pb-[10px] md:px-[32px] lg:mt-4 lg:h-[98%] lg:w-[50%] lg:rounded-[15px] lg:px-[10px] lg:pb-[32px] xl:h-[91%] xl:px-[32px] 2xl:h-[91%] 2xl:rounded-3xl">
                    <div className="mx-auto mt-8 flex h-[48px] w-[128px] items-center gap-2 lg:mx-0">
                        <Image
                            src={vaultaLogo}
                            className=""
                            alt="vaulta logo"
                            priority
                        />
                    </div>
                    {children}

                    <div className="mt-auto hidden items-center justify-between text-[14px] leading-[20px] text-[#535862] 2xl:flex">
                        <p className="">© Vaulta Inc {currentYear}</p>

                        <p className="">hello@usevaulta.com</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
