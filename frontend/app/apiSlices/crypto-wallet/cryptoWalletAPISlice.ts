import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import { CreateCryptoWalletPayload } from "./cryptoWalletAPI.types";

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
        }),
    });

export const { useCreateCryptoWalletMutation } = cryptoWalletAPISlice;
