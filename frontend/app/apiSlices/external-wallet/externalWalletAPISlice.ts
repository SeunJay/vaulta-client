import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import { CryptoBeneficiaryPayload } from "./externalWalletAPI.types";

export const externalWalletAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["External-Wallets"],
    })
    .injectEndpoints({
        endpoints: build => ({
            createCryptoBeneficiary: build.mutation<
                BaseAPIResponse,
                CryptoBeneficiaryPayload
            >({
                query: data => ({
                    method: "POST",
                    url: "/external-wallet",
                    data: { ...data },
                }),
                invalidatesTags: ["External-Wallets"],
            }),
        }),
    });

export const { useCreateCryptoBeneficiaryMutation } = externalWalletAPISlice;
