import React from "react";
import KybSummaryCard from "./KybSummaryCard";
import BuildingIcon from "../svg_components/BuildingIcon";
import UsersIcon from "../svg_components/UsersIcon";
import FilePlusIcon from "../svg_components/FilePlusIcon";
import useFetchKybProgress from "./useFetchKybProgress";

const KybSummary = () => {
    const {
        businessInfoProgress,
        directorsInfoProgress,
        uploadedDocsProgress,
        signedOffStatus,
        isFlagged,
    } = useFetchKybProgress();

    return (
        <div className="flex h-auto w-full flex-col gap-[24px] md:w-[50%]">
            <KybSummaryCard
                title="Business Information"
                description="Tell us about your company—basic details to help us verify your business."
                percentage={businessInfoProgress}
                icon={<BuildingIcon />}
                tab="business-info"
                isSignedOff={signedOffStatus.businessInfo}
                isFlagged={isFlagged.businessInfo}
            />
            <KybSummaryCard
                title="Directors Information"
                description="Share details of your directors or key individuals associated with the business."
                percentage={directorsInfoProgress}
                icon={<UsersIcon />}
                tab="directors-info"
                isSignedOff={signedOffStatus.directorInfo}
                isFlagged={isFlagged.directorInfo}
            />
            <KybSummaryCard
                title="Upload Documents"
                description="Upload the required documents so we can complete your verification."
                percentage={uploadedDocsProgress}
                icon={<FilePlusIcon />}
                tab="upload-docs"
                isSignedOff={signedOffStatus.documentsUpload}
                isFlagged={isFlagged.documentsUpload}
            />
        </div>
    );
};

export default KybSummary;
