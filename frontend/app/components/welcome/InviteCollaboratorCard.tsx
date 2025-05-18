"use client";
import React, { useState } from "react";
import KybSummary from "./KybSummary";
import PlusIcon from "../svg_components/PlusIcon";
import InviteCollaboratorModal from "../modals/invitation/InviteCollaborationModal";
import InviteSentModal from "../modals/invitation/InviteSentModal";

const InviteCollaboratorCard = () => {
    const [modalOpen, setModalOpen] = useState(false);
    const [inviteSentOpen, setInviteSentOpen] = useState(false);
    const [email, setEmail] = useState("");

    const handleModalVisibility = (status: boolean) => {
        setModalOpen(status);
    };

    const handleEmailChange = (email: string) => {
        setEmail(email);
    };

    const handleInviteSentModalVisibility = (status: boolean) => {
        setInviteSentOpen(status);
    };

    const renderInvitationCollaboratorModal = () => {
        const modal = (
            <InviteCollaboratorModal
                isOpen={modalOpen}
                handleModalVisibility={handleModalVisibility}
                handleEmailChange={handleEmailChange}
                handler={() => {
                    setModalOpen(false);
                    handleInviteSentModalVisibility(true);
                }}
            />
        );

        return modal;
    };

    const renderInviteSentModal = () => {
        const modal = (
            <InviteSentModal
                isOpen={inviteSentOpen}
                email={email}
                handleModalVisibility={handleInviteSentModalVisibility}
            />
        );

        return modal;
    };

    return (
        <section className="flex flex-col gap-[24px] md:flex-row">
            {renderInvitationCollaboratorModal()}
            {renderInviteSentModal()}
            <div className="flex h-auto w-full flex-col justify-between gap-[12px] rounded-[16px] border border-[#D5D7DA] p-[20px] md:h-[220px] md:w-[50%] dark:border-[#45464b]">
                <div className="flex flex-col gap-[8px]">
                    <h2 className="text-[14px] leading-[20px] font-semibold text-[#181D27] dark:text-white">
                        Invite Collaborator
                    </h2>
                    <p className="max-w-[600px] text-[12px] leading-[18px] text-[#717680]">
                        Invite trusted parties from your organization to upload
                        required personal or business information (such as ID,
                        address, and ownership details). Collaborators can help
                        complete your verification faster and more accurately.
                    </p>
                </div>

                <button
                    className="flex h-[40px] w-[180px] cursor-pointer items-center justify-center gap-[5px] rounded-[8px] border border-[#D5D7DA] px-[14px] py-[10px] dark:border-[#45464b]"
                    onClick={() => setModalOpen(true)}
                >
                    <PlusIcon />
                    <span className="text-[14px] leading-[20px] font-medium text-[#414651] dark:text-white">
                        Invite Collaborator
                    </span>
                </button>
            </div>

            <KybSummary />
        </section>
    );
};

export default InviteCollaboratorCard;
