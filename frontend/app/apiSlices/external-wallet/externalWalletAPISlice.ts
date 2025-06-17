import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import {
    CryptoBeneficiaryPayload,
    FetchExternalWalletsResponse,
    FetchFormattedBeneficiariesResponse,
} from "./externalWalletAPI.types";
import { assignBackgroundColors } from "@/lib/utils";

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
            fetchCryptoBeneficiaries: build.query<
                FetchFormattedBeneficiariesResponse,
                null
            >({
                query: data => ({
                    method: "GET",
                    url: "/external-wallet",
                }),
                providesTags: ["External-Wallets"],
                transformResponse: (response: FetchExternalWalletsResponse) => {
                    const cryptoBeneficiaries =
                        response.data.external_wallets.map(account => ({
                            id: account.id,
                            account_name: `${account.wallet_name} * ${account.currency}`,
                            account_number: account.wallet_address,
                            address: "",
                            bank_address: "",
                            bank_code: "",
                            bank_name: "",
                            business_id: account.business_id,
                            city: "",
                            country: "",
                            country_account_type: "",
                            created_at: account.created_at,
                            currency: account.currency,
                            email: "",
                            payment_method: "",
                            routing_number: "",
                            sort_code: "",
                            state: "",
                            status: account.status,
                            swift_code: "",
                            updated_at: account.updated_at,
                            zip_code: "",
                            network: account.network,
                        }));

                    const beneficiaries =
                        assignBackgroundColors(cryptoBeneficiaries);

                    return {
                        beneficiaries,
                    };
                },
            }),
        }),
    });

export const {
    useCreateCryptoBeneficiaryMutation,
    useFetchCryptoBeneficiariesQuery,
} = externalWalletAPISlice;
