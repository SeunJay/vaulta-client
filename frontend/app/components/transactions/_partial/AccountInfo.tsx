import React from "react";
import InfoSummary from "@/components/ui/info-summary/InfoSummary";
import { AccountInfoProps } from "./types";
import { shouldShowField } from "./utils";

const AccountInfo: React.FC<AccountInfoProps> = ({
    currency,
    accountName,
    accountNumber,
    bankName,
    network,
    address,
    routingNumber,
    isCrypto = false,
}) => {
    if (isCrypto) {
        return (
            <>
                <InfoSummary heading="Asset" value={currency} />
                {shouldShowField(network) && (
                    <InfoSummary heading="Network" value={network || ""} />
                )}
                {shouldShowField(address) && (
                    <InfoSummary 
                        heading="Wallet Address" 
                        value={address || ""} 
                        isCopy 
                    />
                )}
            </>
        );
    }

    return (
        <>
            <InfoSummary heading="Account Used" value={currency} />
            {shouldShowField(accountName) && (
                <InfoSummary
                    heading="Account Name"
                    value={accountName || ""}
                    isLengthy={false}
                />
            )}
            {shouldShowField(accountNumber) && (
                <InfoSummary
                    heading="Account Number"
                    value={accountNumber || ""}
                    isLengthy={false}
                    isCopy
                />
            )}
            {shouldShowField(bankName) && (
                <InfoSummary
                    heading="Bank Name"
                    value={bankName || ""}
                    isLengthy={false}
                />
            )}
            {currency === "USD" && shouldShowField(routingNumber) && (
                <>
                    <InfoSummary
                        heading="Currency"
                        value={currency}
                        isLengthy={false}
                    />
                    <InfoSummary
                        heading="Routing Number"
                        value={routingNumber || ""}
                        isLengthy={false}
                    />
                </>
            )}
        </>
    );
};

export default AccountInfo;