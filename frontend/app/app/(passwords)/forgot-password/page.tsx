import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import React from "react";

const ForgotPassword = () => {
    return (
        <div className="mt-10.5 flex w-full flex-col items-center justify-center md:mt-0 md:h-screen">
            <ForgotPasswordForm />
        </div>
    );
};

export default ForgotPassword;
