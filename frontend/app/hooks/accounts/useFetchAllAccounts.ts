import { useFetchAccountsQuery } from "@/apiSlices/accounts/accountAPISlice";
import { useFetchCryptoWalletsQuery } from "@/apiSlices/crypto-wallet/cryptoWalletAPISlice";
import { useMemo } from "react";

const useFetchAllAccounts = () => {
    const { data, isFetching } = useFetchCryptoWalletsQuery(null, {
        refetchOnMountOrArgChange: true,
    });
    const { data: accountsResponse, isFetching: accountsLoading } =
        useFetchAccountsQuery(null, {
            refetchOnMountOrArgChange: true,
        });

    const cryptoWallets = useMemo(() => data?.accounts || [], [data]);

    const regularAccounts = useMemo(
        () => accountsResponse?.accounts || [],
        [accountsResponse],
    );

    const allAccounts = useMemo(() => {
        const mergedAccounts = [...regularAccounts, ...cryptoWallets].map(
            acct => ({
                ...acct,
                network: acct.network || "",
            }),
        );

        return mergedAccounts;
    }, [regularAccounts, cryptoWallets]);

    const isAccounts = useMemo(() => allAccounts.length > 0, [allAccounts]);

    const isLoading = isFetching || accountsLoading;

    return {
        allAccounts,
        isLoading,
        isAccounts,
        defaultSourceAcct: allAccounts.find(acct => acct.currency === "NGN"),
        defaultDestinationAcct: allAccounts.find(
            acct => acct.currency === "USDC",
        ),
    };
};

export default useFetchAllAccounts;
