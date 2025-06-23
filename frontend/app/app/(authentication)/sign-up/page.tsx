import SignupForm from "@/components/auth/SignupForm";
import Link from "next/link";
import React from "react";

const Signup = () => {
    const currentYear = new Date().getFullYear();

    return (
        <main className="no-scrollbar flex h-full w-full flex-col overflow-y-auto md:h-[900px] lg:h-full">
            <section className="mx-auto mt-4 flex w-full flex-col gap-[32px] lg:mt-5 lg:h-auto lg:w-[90%] xl:w-full 2xl:w-[500px]">
                <div className="flex w-full flex-col items-center gap-[12px]">
                    <h2 className="text-center text-[24px] leading-[30px] font-semibold text-[#181D27] lg:text-[27px] lg:leading-[30px] xl:text-[36px] xl:leading-[44px]">
                        Sign up
                    </h2>
                    <p className="text-center text-[14px] leading-[20px] font-normal text-[#535862] lg:text-[14px] lg:leading-[24px]">
                        Unlock smarter, faster cross-border payments for your
                        business
                    </p>
                </div>

                <SignupForm />

                <p className="text-center text-[14px] leading-[20px] text-[#535862]">
                    Already have an account?{" "}
                    <Link href={"/login"} className="text-[#A15C07]">
                        Log in
                    </Link>
                </p>
            </section>
        </main>
    );
};

export default Signup;
