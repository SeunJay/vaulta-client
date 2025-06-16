import { apiService } from "../index";
import { BaseAPIResponse } from "@/types";
import { BusinessResponse } from "./businessAPI.types";
import { countryCodeToNameMap } from "@/constants/maps";

export const businessAPISlice = apiService
    .enhanceEndpoints({
        addTagTypes: ["Business"],
    })
    .injectEndpoints({
        endpoints: build => ({
            fetchBusiness: build.query<BusinessResponse, null>({
                query: () => ({
                    method: "GET",
                    url: "/business",
                }),
                providesTags: ["Business"],
                transformResponse: (response: BusinessResponse) => {
                    return {
                        message: response.message,
                        status: response.status,
                        data: {
                            ...response.data,
                            country_of_incorporation:
                                countryCodeToNameMap[
                                    response.data.country_of_incorporation
                                ],
                            client_countries:
                                response.data.client_countries?.map(
                                    country => countryCodeToNameMap[country],
                                ),
                        },
                    };
                },
            }),
        }),
    });

export const { useFetchBusinessQuery } = businessAPISlice;
