import LoginForm from "@/components/auth/LoginForm";
import Link from "next/link";
import React from "react";

const Login = () => {
    const currentYear = new Date().getFullYear();

    // md:h-[600px] lg:h-[400px]

    return (
        <main className="no-scrollbar flex h-full w-full flex-col items-center justify-center overflow-y-auto xl:h-full">
            <section className="mx-auto mt-12 flex h-auto w-full flex-col gap-[32px] lg:mt-10 lg:w-[90%] xl:mt-0 xl:w-full 2xl:w-[500px]">
                <div className="flex w-full flex-col items-center gap-[12px]">
                    <h2 className="text-center text-[24px] leading-[30px] font-semibold text-[#181D27] lg:text-[27px] 2xl:text-[36px] 2xl:leading-[30px]">
                        Login to your account
                    </h2>
                    <p className="text-center text-[14px] leading-[20px] font-normal text-[#535862] lg:text-[14px] lg:leading-[24px]">
                        Welcome back! Please enter your details.
                    </p>
                </div>

                <LoginForm />

                <p className="text-center text-[14px] leading-[20px] text-[#535862]">
                    Don’t have an account?
                    <Link href={"/sign-up"} className="ml-1 text-[#A15C07]">
                        Sign up
                    </Link>
                </p>

                {/* <div className="mx-auto mt-auto hidden w-full items-center justify-between text-[14px] leading-[20px] text-[#535862] lg:flex lg:w-[95%] lg:text-[12px] 2xl:text-[14px]">
                    <p className="">© Vaulta Inc {currentYear}</p>

                    <p className="">hello@usevaulta.com</p>
                </div> */}
            </section>
        </main>
    );
};

export default Login;
