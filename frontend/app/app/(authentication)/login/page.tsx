import LoginForm from "@/components/auth/LoginForm";
import Link from "next/link";
import React from "react";

const Login = () => {
    return (
        <main className="no-scrollbar flex h-full w-full flex-col overflow-y-auto md:h-[600px] lg:h-[400px] xl:h-full">
            <section className="mx-auto mt-[12px] flex h-auto w-full flex-col gap-[32px] lg:mt-10 lg:w-[90%] xl:mt-25 xl:w-[500px]">
                <div className="flex w-full flex-col items-center gap-[12px]">
                    <h2 className="text-center text-[24px] leading-[30px] font-semibold text-[#181D27] lg:text-[27px] lg:leading-[30px] xl:text-[36px] xl:leading-[44px]">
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
            </section>
        </main>
    );
};

export default Login;
