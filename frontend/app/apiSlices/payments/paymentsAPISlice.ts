import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import {
    CryptoPaymentPayload,
    InstantFXPayload,
    InternalPaymentPayload,
    SwapCurrencyPayload,
} from "./paymentsAPI.types";

export const paymentsAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Transactions"],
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
                invalidatesTags: ["Transactions"],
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
                invalidatesTags: ["Transactions"],
            }),
            swapCurrency: build.mutation<BaseAPIResponse, SwapCurrencyPayload>({
                query: data => ({
                    method: "POST",
                    url: "/payments/swap-currency",
                    data: { ...data },
                }),
                invalidatesTags: ["Transactions"],
            }),
            instantFX: build.mutation<BaseAPIResponse, InstantFXPayload>({
                query: data => ({
                    method: "POST",
                    url: "/payments/instant-fx",
                    data: { ...data },
                }),
                invalidatesTags: ["Transactions"],
            }),
        }),
    });

export const {
    useCryptoWalletToExternalWalletPaymentMutation,
    useSinglePayoutMutation,
    useSwapCurrencyMutation,
    useInstantFXMutation,
} = paymentsAPISlice;
