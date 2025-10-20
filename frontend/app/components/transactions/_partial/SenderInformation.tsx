import React from "react";
import InfoSummaryCard from "@/components/ui/info-summary/InfoSummaryCard";
import AccountInfo from "./AccountInfo";
import { isCryptoCurrency, isTransactionType } from "./utils";
import { TRANSACTION_TYPES } from "./types";

interface SenderInformationProps {
    transactionType: string;
    fromCurrency: string;
    fromNetwork?: string;
    fromAddress?: string;
    fromAccountName?: string;
    fromAccountNumber?: string;
    fromBankName?: string;
}

const SenderInformation: React.FC<SenderInformationProps> = ({
    transactionType,
    fromCurrency,
    fromNetwork,
    fromAddress,
    fromAccountName,
    fromAccountNumber,
    fromBankName,
}) => {
    const showSenderInfo = 
        isTransactionType(transactionType, TRANSACTION_TYPES.PAYOUT) ||
        transactionType.toLowerCase().includes("fund") ||
        isTransactionType(transactionType, TRANSACTION_TYPES.CURRENCY_SWAP) ||
        isTransactionType(transactionType, TRANSACTION_TYPES.INSTANT_FX);

    if (!showSenderInfo) {
        return null;
    }

    const isCrypto = isCryptoCurrency(fromCurrency);
    const showWalletAddress = 
        isTransactionType(transactionType, TRANSACTION_TYPES.PAYOUT) ||
        transactionType.toLowerCase().includes("fund") ||
        isTransactionType(transactionType, TRANSACTION_TYPES.INSTANT_FX);

    return (
        <InfoSummaryCard heading="Sender Information">
            <AccountInfo
                currency={fromCurrency}
                network={fromNetwork}
                address={showWalletAddress ? fromAddress : undefined}
                accountName={fromAccountName}
                accountNumber={fromAccountNumber}
                bankName={fromBankName}
                isCrypto={isCrypto}
            />
        </InfoSummaryCard>
    );
};

export default SenderInformation;