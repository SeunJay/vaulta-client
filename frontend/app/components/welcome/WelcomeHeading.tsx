import React from "react";
import Image from "next/image";
import confetti from "../../public/images/confetti.svg";

const WelcomeHeading = () => {
    return (
        <div className="flex w-full flex-col items-center gap-[16px] px-3 md:w-[450px] lg:w-[590px]">
            <div className="h-[60px] w-[60px]">
                <Image
                    src={confetti}
                    className="h-full w-full"
                    width={60}
                    height={60}
                    alt="confetti icon"
                    priority
                />
            </div>

            <h2 className="m-0 text-center text-[27px] leading-[38px] font-semibold lg:text-[30px] lg:leading-[38px]">
                Welcome Olumide!
            </h2>
            <p className="m-0 text-center text-[14px] leading-[20px] text-[#94979C]">
                Welcome to Vaulta. Let’s get you set up with a quick onboarding
                process to help you start transacting seamlessly.
            </p>
        </div>
    );
};

export default WelcomeHeading;
