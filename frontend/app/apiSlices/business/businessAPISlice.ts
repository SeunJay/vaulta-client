import { apiService } from "../index";
import { BaseAPIResponse } from "@/types";
import { BusinessResponse } from "./businessAPI.types";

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
            }),
        }),
    });

export const { useFetchBusinessQuery } = businessAPISlice;
