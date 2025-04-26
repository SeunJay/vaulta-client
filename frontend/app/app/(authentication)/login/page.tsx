import LoginForm from "@/components/auth/LoginForm";
import Link from "next/link";
import React from "react";

const Login = () => {
    return (
        <main className="flex h-full w-full flex-col">
            <section className="mx-auto mt-25 flex h-auto w-full flex-col gap-[32px] lg:w-[500px]">
                <div className="flex w-full flex-col items-center gap-[12px]">
                    <h2 className="text-center text-[24px] leading-[30px] font-semibold text-[#181D27] lg:text-[36px] lg:leading-[44px]">
                        Login to your account
                    </h2>
                    <p className="text-center text-[14px] leading-[16px] font-normal text-[#535862] lg:text-[14px] lg:leading-[24px]">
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
