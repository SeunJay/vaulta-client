import React from "react";

interface ProfileCardProps {
    children?: React.ReactNode;
}

const ProfileCard = ({ children }: ProfileCardProps) => {
    return (
        <div className="rounded-[16px] border border-[#E9EAEB] p-[20px]">
            {children}
        </div>
    );
};

export default ProfileCard;
