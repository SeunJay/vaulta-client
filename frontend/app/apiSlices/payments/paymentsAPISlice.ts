import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import {
    CryptoPaymentPayload,
    InternalPaymentPayload,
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
            // InternalPaymentPayload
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
        }),
    });

export const {
    useCryptoWalletToExternalWalletPaymentMutation,
    useSinglePayoutMutation,
} = paymentsAPISlice;
