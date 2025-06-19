import Image from "next/image";
import authBackgroundImageOne from "../../public/images/auth-bg-1.png";
import authBackgroundImageTwo from "../../public/images/auth-bg-2.svg";
import authBackgroundImageThree from "../../public/images/auth-bg-3.png";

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
                    {/*  */}
                    {/* <div className="first-auth-bg-gradient relative flex h-full w-full flex-col items-center justify-center border">
                        <div className="relative mx-auto flex w-[90%] items-center justify-center border mt-5">
                            <div className="absolute top-[-50] left-[5] h-[148px] w-[50%] rounded-[12px] border border-red-500 bg-[#000] p-[16px]"></div>
                            <div className="mx-auto h-[256px] w-[70%] rounded-[16px] bg-[#000] p-[17px]"></div>
                            <div className="absolute right-[5] bottom-[-60] h-[106px] w-[35%] rounded-[12px] border border-red-500 bg-[#000] p-[16px]"></div>
                        </div>

                        <div className="mx-auto mt-55 flex w-[90%] flex-col items-center gap-[8px]">
                            <h2 className="m-0 text-[24px] font-semibold text-white 2xl:text-[32px]">
                                Smart FX Management
                            </h2>
                            <p className="text-center text-[16px] leading-[24px] text-[#D5D7DA]">
                                Get real-time FX rates and optimize your
                                international transactions with custom currency
                                solutions that save money.
                            </p>
                        </div>
                    </div> */}
                    <div className="relative h-full w-full overflow-hidden rounded-2xl">
                        <Image
                            src={authBackgroundImageTwo}
                            fill
                            className=""
                            alt="auth background image"
                            priority
                        />
                    </div>
                    {/* <AuthBackgroundSlider /> */}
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
