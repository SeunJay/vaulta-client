import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import {
    CreateDepositPayload,
    CreateDepositResponse,
    InstantFXPayload,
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
                FormData
            >({
                query: data => ({
                    method: "POST",
                    url: "/payments/crypto/wallet-to-external",
                    data,
                    headers: { "Content-Type": "multipart/form-data" },
                }),
                invalidatesTags: ["Transactions"],
            }),
            singlePayout: build.mutation<BaseAPIResponse, FormData>({
                query: data => ({
                    method: "POST",
                    url: "/payments/account/single-payout",
                    data,
                    headers: { "Content-Type": "multipart/form-data" },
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
            createDeposit: build.mutation<
                CreateDepositResponse,
                CreateDepositPayload
            >({
                query: data => ({
                    method: "POST",
                    url: "/payments/create-deposit",
                    data: { ...data },
                }),
                invalidatesTags: ["Transactions"],
            }),
        }),
    });

export const {
    useCreateDepositMutation,
    useCryptoWalletToExternalWalletPaymentMutation,
    useSinglePayoutMutation,
    useSwapCurrencyMutation,
    useInstantFXMutation,
} = paymentsAPISlice;
