import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import {
    CreateCryptoWalletPayload,
    FetchCryptoWalletsResponse,
} from "./cryptoWalletAPI.types";

export const cryptoWalletAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Wallets"],
    })
    .injectEndpoints({
        endpoints: build => ({
            createCryptoWallet: build.mutation<
                BaseAPIResponse,
                CreateCryptoWalletPayload
            >({
                query: data => ({
                    method: "POST",
                    url: "/crypto-wallet",
                    data: { ...data },
                }),
                invalidatesTags: ["Wallets"],
            }),
            fetchCryptoWallets: build.query<FetchCryptoWalletsResponse, null>({
                query: data => ({
                    method: "GET",
                    url: "/crypto-wallet",
                }),
                providesTags: ["Wallets"],
            }),
        }),
    });

export const { useCreateCryptoWalletMutation, useFetchCryptoWalletsQuery } =
    cryptoWalletAPISlice;
