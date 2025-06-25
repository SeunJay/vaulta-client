import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import {
    CryptoPaymentPayload,
    InternalPaymentPayload,
    SwapCurrencyPayload,
} from "./paymentsAPI.types";

export const paymentsAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Payouts"],
    })
    .injectEndpoints({
        endpoints: build => ({
            cryptoWalletToExternalWalletPayment: build.mutation<
                BaseAPIResponse,
                CryptoPaymentPayload
            >({
                query: data => ({
                    method: "POST",
                    url: "/payments/crypto/wallet-to-external",
                    data: { ...data },
                }),
                invalidatesTags: ["Payouts"],
            }),
            singlePayout: build.mutation<
                BaseAPIResponse,
                InternalPaymentPayload
            >({
                query: data => ({
                    method: "POST",
                    url: "/payments/account/single-payout",
                    data: { ...data },
                }),
                invalidatesTags: ["Payouts"],
            }),
            swapCurrency: build.mutation<
                BaseAPIResponse,
                SwapCurrencyPayload
            >({
                query: data => ({
                    method: "POST",
                    url: "/payments/swap-currency",
                    data: { ...data },
                }),
                invalidatesTags: ["Payouts"],
            }),
        }),
    });

export const {
    useCryptoWalletToExternalWalletPaymentMutation,
    useSinglePayoutMutation,
    useSwapCurrencyMutation,
} = paymentsAPISlice;
