import CreatePasswordForm from "@/components/auth/CreatePasswordForm";
import LockIcon from "@/components/svg_components/LockIcon";
import React from "react";

const CreatePassword = () => {
    return (
        <main className="no-scrollbar flex h-[740px] w-full flex-col overflow-y-auto md:h-[900px] lg:h-full">
            <section className="mx-auto mt-8 flex h-auto w-full flex-col gap-[32px] md:mt-10 lg:mt-5 lg:w-[95%] xl:w-full 2xl:w-[500px]">
                <div className="flex flex-col items-center gap-[24px]">
                    <span className="flex h-[56px] w-[56px] items-center justify-center rounded-[12px] border border-[#D5D7DA]">
                        <LockIcon />
                    </span>
                    <div className="flex w-full flex-col items-center gap-[12px]">
                        <h2 className="text-center text-[24px] leading-[30px] font-semibold text-[#181D27] lg:text-[20px] lg:leading-[20px] 2xl:text-[36px] 2xl:leading-[44px]">
                            Create Password
                        </h2>
                        <p className="text-center text-[14px] leading-[16px] font-normal text-[#535862] lg:text-[13px] 2xl:text-[14px] 2xl:leading-[24px]">
                            Protect your Vaulta account with a secure password
                        </p>
                    </div>
                </div>

                <CreatePasswordForm />
            </section>
        </main>
    );
};

export default CreatePassword;
