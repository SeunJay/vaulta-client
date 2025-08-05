"use client";
import React, { useState } from "react";
import { useAppSelector } from "@/redux/hook";
import { getFXPaymentMethod } from "@/redux/fx/fxSlice";
import ConfirmWalletFXTransfer from "./ConfirmWalletFXTransfer";
import ConfirmNonWalletFXTransfer from "./ConfirmNonWalletFXTransfer";

const TransferReview = () => {
    const paymentMethod = useAppSelector(getFXPaymentMethod);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const isWalletFunding =
        paymentMethod !== "bank" &&
        paymentMethod !== "asset" &&
        paymentMethod !== "mobile";

    const handleModalVisibility = (status: boolean) => setIsModalOpen(status);


    return (
        <main className="mx-auto flex max-w-[640px] flex-col gap-[16px] px-0 md:px-[24px]">
            {isWalletFunding ? (
                <ConfirmWalletFXTransfer
                    isModalOpen={isModalOpen}
                    paymentMethod={paymentMethod}
                    isWalletFunding={isWalletFunding}
                    fundingType={isWalletFunding ? "balance" : "deposit"}
                    handleModalVisibility={handleModalVisibility}
                />
            ) : (
                <ConfirmNonWalletFXTransfer
                    isModalOpen={isModalOpen}
                    paymentMethod={paymentMethod}
                    fundingType={isWalletFunding ? "balance" : "deposit"}
                    handleModalVisibility={handleModalVisibility}
                />
            )}
        </main>
    );
};

export default TransferReview;
