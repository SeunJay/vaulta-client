import Image from "next/image";
import authBackgroundImage from "../../public/images/auth-bg-1.svg";
import vaultaLogo from "../../public/images/vaulta-logo.png";

export default function AuthenticationLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const currentYear = new Date().getFullYear();

    return (
        <div className="flex h-screen w-full gap-4 bg-white px-3 py-5 lg:bg-[#0A0D12]">
            {/* Image Section */}
            <div className="mx-auto flex w-[95%] lg:w-[90%]">
                <div className="hidden h-full flex-1 rounded-3xl lg:block">
                    <div className="relative h-full w-full overflow-hidden rounded-2xl">
                        <Image
                            src={authBackgroundImage}
                            fill
                            className=""
                            alt="auth background image"
                            priority
                        />
                    </div>
                </div>

                {/* Form Section */}
                <div className="flex h-full flex-1 flex-col overflow-hidden rounded-3xl bg-[#fff] px-[32px] pt-0 pb-[32px]">
                    <div className="mt-8 flex h-[48px] w-[128px] items-center gap-2">
                        <Image
                            src={vaultaLogo}
                            className=""
                            alt="vaulta logo"
                            priority
                        />
                    </div>
                    {children}

                    <div className="mt-auto flex items-center justify-between text-[14px] leading-[20px] text-[#535862]">
                        <p className="">© Vaulta Inc {currentYear}</p>

                        <p className="">hello@usevaulta.com</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
