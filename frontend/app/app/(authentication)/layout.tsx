import Image from "next/image";
import authBackgroundImage from "../../public/images/auth-bg-2.svg";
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
                <div className="hidden h-[90%] w-[50%] rounded-4xl lg:block lg:h-[97%] xl:h-[91%]">
                    <div className="relative h-full w-full overflow-hidden rounded-2xl">
                        <Image
                            src={authBackgroundImage}
                            fill
                            className=""
                            alt="auth background image"
                            priority
                        />
                    </div>
                    {/* <AuthBackgroundSlider /> */}
                </div>

                {/* Form Section */}
                <div className="mt-2 flex h-auto flex-1 flex-col overflow-hidden rounded-3xl bg-[#fff] px-[10px] pt-0 pb-[10px] md:px-[32px] lg:mt-4 lg:h-[98%] lg:rounded-[15px] lg:px-[10px] lg:pb-[32px] xl:h-[92%] xl:px-[32px] 2xl:h-[91%] 2xl:rounded-3xl">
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
