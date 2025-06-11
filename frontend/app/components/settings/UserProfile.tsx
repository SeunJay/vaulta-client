import React from "react";
import ProfileCard from "./profile/ProfileCard";

const UserProfile = () => {
    return (
        <div className="flex h-auto w-full flex-col gap-[32px]">
            <ProfileCard>
                <div className="flex w-full items-center gap-[20px]">
                    <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full border border-[#E9EAEB] p-[4px]">
                        <span className="flex h-[64px] w-[64px] items-center justify-center rounded-full border border-[#E9EAEB] bg-[#F5F5F5]">
                            <h2 className="text-[30px] font-semibold text-[#717680] dark:text-white">
                                TD
                            </h2>
                        </span>
                    </span>

                    <div className="flex flex-col gap-[8px]">
                        <h2 className="m-0 text-[24px] font-semibold text-[#181D27] dark:text-white">
                            Tunde Dada
                        </h2>
                        <p className="m-0 text-[16px] text-[#535862] dark:text-white font-normal">
                            tundedada@gmail.com
                        </p>
                    </div>
                </div>
            </ProfileCard>

            {/* <ProfileCard>
                <div className="flex w-full items-center gap-[29px]">
                    <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full border border-[#E9EAEB] p-[4px]">
                        <span className="flex h-[64px] w-[64px] items-center justify-center rounded-full border border-[#E9EAEB] bg-[#F5F5F5]">
                            <h2 className="text-[30px] font-semibold text-[#717680] dark:text-white">
                                TD
                            </h2>
                        </span>
                    </span>
                </div>
            </ProfileCard> */}
        </div>
    );
};

export default UserProfile;
