import React from "react";

interface ProfileCardProps {
    children?: React.ReactNode;
}

const ProfileCard = ({ children }: ProfileCardProps) => {
    return (
        <div className="rounded-[16px] border border-[#E9EAEB] px-[20px] pt-[20px] pb-[27px] dark:border-[#373A41]">
            {children}
        </div>
    );
};

export default ProfileCard;
