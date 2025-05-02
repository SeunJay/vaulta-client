"use client";
import React, { useMemo } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import Image from "next/image";
import confetti from "../../public/images/confetti.svg";
import { useFetchAuthUserQuery } from "@/apiSlices/auth/authAPISlice";

const WelcomeHeading = () => {
    const { data, isFetching } = useFetchAuthUserQuery(null);

    const firstName = useMemo(() => {
        if (!data) return "";
        return `${data.data?.first_name}`;
    }, [data]);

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
            {isFetching ? (
                <h2 className="m-0 text-center text-[27px] leading-[38px] font-semibold lg:text-[30px] lg:leading-[38px]">
                    <Skeleton height={40} width={250} />
                </h2>
            ) : (
                <h2 className="m-0 text-center text-[27px] leading-[38px] font-semibold lg:text-[30px] lg:leading-[38px]">
                    Welcome {firstName}!
                </h2>
            )}

            <p className="m-0 text-center text-[14px] leading-[20px] text-[#94979C]">
                Welcome to Vaulta. Let’s get you set up with a quick onboarding
                process to help you start transacting seamlessly.
            </p>
        </div>
    );
};

export default WelcomeHeading;
