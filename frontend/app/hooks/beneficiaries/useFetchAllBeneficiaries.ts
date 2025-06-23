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

        return walletBeneficiariesResponse.beneficiaries;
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
