import React from "react";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";
import BeneficiaryDetailsForm from "@/components/fx-transfers/BeneficiaryDetails";

const FXBeneficiaryDetails = () => {
    return (
        <div className="scrollbar-hide mx-auto mt-[100px] mb-[32px] h-full w-[90%] overflow-auto md:w-[95%] lg:h-[calc(100vh-150px)] lg:w-full xl:mt-[0px]">
            <ProtectedRoute>
                <BeneficiaryDetailsForm />
            </ProtectedRoute>
        </div>
    );
};

export default FXBeneficiaryDetails;
