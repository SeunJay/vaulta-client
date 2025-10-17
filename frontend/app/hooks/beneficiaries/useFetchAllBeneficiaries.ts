import { useFetchBeneficiariesQuery } from "@/apiSlices/beneficiary/beneficiaryAPISlice";
import { useFetchCryptoBeneficiariesQuery } from "@/apiSlices/external-wallet/externalWalletAPISlice";
import { useMemo } from "react";

const useFetchAllBeneficiaries = () => {
    const { data: walletBeneficiariesResponse } = useFetchBeneficiariesQuery({
        cursor: "",
        searchTerm: "",
    });
    const { data: cryptoBeneficiariesResponse } =
        useFetchCryptoBeneficiariesQuery({
            cursor: "",
            searchTerm: "",
        });

    const walletBeneficiaries = useMemo(() => {
        if (!walletBeneficiariesResponse) return [];

        return walletBeneficiariesResponse.beneficiaries.map(beneficiary => ({
            ...beneficiary,
            account_number:
                beneficiary.account_number === "N/A"
                    ? beneficiary.mobile_number
                    : beneficiary.account_number,
            bank_name:
                beneficiary.bank_name === "N/A"
                    ? beneficiary.momo_provider
                    : beneficiary.bank_name,
        }));
    }, [walletBeneficiariesResponse]);

    const cryptoBeneficiaries = useMemo(() => {
        if (!cryptoBeneficiariesResponse) return [];

        return cryptoBeneficiariesResponse.beneficiaries;
    }, [cryptoBeneficiariesResponse]);

    const beneficiaries = [...walletBeneficiaries, ...cryptoBeneficiaries];

    return {
        beneficiaries,
    };
};

export default useFetchAllBeneficiaries;
