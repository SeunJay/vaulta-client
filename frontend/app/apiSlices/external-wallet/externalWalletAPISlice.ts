import { BaseAPIResponse } from "@/types";
import { apiService } from "../index";
import { v4 as uuidv4 } from "uuid";
import {
    CryptoBeneficiaryPayload,
    FetchExternalWalletsResponse,
    FetchFormattedBeneficiariesResponse,
} from "./externalWalletAPI.types";
import {
    assignBackgroundColors,
    formatDateAsText,
    formFilterQuery,
    removeEmptyObjectKeys,
    truncateText,
} from "@/lib/utils";
import { BeneficiariesParams } from "../beneficiary/beneficiaryAPI.types";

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
                BeneficiariesParams
            >({
                query: ({
                    cursor = "",
                    limit = 10,
                    searchTerm = "",
                    filter,
                }) => {
                    let filterQuery = "";

                    const trimmedFilterQuery = filter
                        ? removeEmptyObjectKeys(filter)
                        : {};

                    if (
                        trimmedFilterQuery &&
                        Object.keys(trimmedFilterQuery).length > 0
                    ) {
                        filterQuery = formFilterQuery(trimmedFilterQuery);
                    }

                    if (searchTerm.length > 0) {
                        filterQuery = `filter=account_name|like|${searchTerm}&logic=or`;
                    }

                    const url =
                        filterQuery.length > 0
                            ? `/external-wallet?cursor=${cursor}&limit=${limit}&${filterQuery}`
                            : `/external-wallet?cursor=${cursor}&limit=${limit}`;
                    return {
                        method: "GET",
                        url,
                    };
                },
                providesTags: ["External-Wallets"],
                transformResponse: (response: FetchExternalWalletsResponse) => {
                    const cryptoBeneficiaries =
                        response.data.external_wallets.map(account => ({
                            id: account.id,
                            account_name: account.wallet_name,
                            // account_number: truncateText(
                            //     account.wallet_address,
                            //     20,
                            // ),
                            account_number: account.wallet_address,
                            address: "",
                            bank_address: "",
                            bank_code: "",
                            bank_name: "",
                            business_id: account.business_id,
                            city: "",
                            country: "",
                            country_account_type: "",
                            created_at: formatDateAsText(account.created_at),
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
                            mobile_number: "",
                            momo_provider: "",
                        }));

                    const beneficiaries = assignBackgroundColors(
                        cryptoBeneficiaries,
                    ).map(beneficiary => ({
                        ...beneficiary,
                        customId: uuidv4(),
                        account_name: `${beneficiary.account_name} * ${beneficiary.currency} * ${beneficiary.backgroundColor}`,
                    }));

                    return {
                        beneficiaries,
                        pageInfo: {
                            ...response.data.pageInfo,
                        },
                    };
                },
            }),
            fetchSingleCryptoBeneficiary: build.query<
                BaseAPIResponse,
                { id: string }
            >({
                query: data => ({
                    method: "GET",
                    url: `/external-wallet/${data.id}`,
                }),
                providesTags: ["External-Wallets"],
            }),
        }),
    });

export const {
    useCreateCryptoBeneficiaryMutation,
    useFetchCryptoBeneficiariesQuery,
    useFetchSingleCryptoBeneficiaryQuery,
} = externalWalletAPISlice;
