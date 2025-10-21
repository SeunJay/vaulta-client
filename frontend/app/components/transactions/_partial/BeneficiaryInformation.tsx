import React from "react";
import InfoSummaryCard from "@/components/ui/info-summary/InfoSummaryCard";
import AccountInfo from "./AccountInfo";
import { isCryptoCurrency, isTransactionType } from "./utils";
import { TRANSACTION_TYPES } from "./types";

interface BeneficiaryInformationProps {
    transactionType: string;
    toCurrency: string;
    toNetwork?: string;
    toAddress?: string;
    toAccountName?: string;
    toAccountNumber?: string;
    toBankName?: string;
    routingNumber?: string;
}

const BeneficiaryInformation: React.FC<BeneficiaryInformationProps> = ({
    transactionType,
    toCurrency,
    toNetwork,
    toAddress,
    toAccountName,
    toAccountNumber,
    toBankName,
    routingNumber,
}) => {
    const showBeneficiaryInfo = !isTransactionType(transactionType, TRANSACTION_TYPES.ACCOUNT_FUND);

    if (!showBeneficiaryInfo) {
        return null;
    }

    const isCrypto = isCryptoCurrency(toCurrency);

    return (
        <InfoSummaryCard heading="Beneficiary Information">
            <AccountInfo
                currency={toCurrency}
                network={toNetwork}
                address={toAddress}
                accountName={toAccountName}
                accountNumber={toAccountNumber}
                bankName={toBankName}
                routingNumber={routingNumber}
                isCrypto={isCrypto}
            />
        </InfoSummaryCard>
    );
};

export default BeneficiaryInformation;