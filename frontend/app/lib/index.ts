import { countriesAxiosClient, countriesClient } from "@/axios/countries";
import {
    State,
    City,
    StatesResponse,
    CitiesResponse,
    CountriesResponse,
} from "@/types/country";

export const fetchStatesByCountry = async (countryCode: string) => {
    try {
        const { data } = await countriesAxiosClient<State[]>(
            `/${countryCode}/states`,
        );

        return data.map(state => ({
            label: state.name,
            value: state.name,
            stateCode: state.iso2,
        }));
    } catch (error) {
        return [];
    }
};

export const fetchCityByCountryAndState = async (
    countryCode: string,
    stateCode: string,
) => {
    try {
        const { data } = await countriesAxiosClient<City[]>(
            `/${countryCode}/states/${stateCode}/cities`,
        );

        return data.map(city => ({
            label: city.name,
            value: city.name,
        }));
    } catch (error) {
        return [];
    }
};

export const getAllCountries = async () => {
    try {
        const response = await countriesClient.get<CountriesResponse>("");

        return response.data.data.map(country => ({
            label: country.country,
            value: country.country,
        }));
    } catch (error) {
        return [];
    }
};

export const getStatesByCountry = async (country: string) => {
    const data = {
        country,
    };
    try {
        const response = await countriesClient.post<StatesResponse>(
            `/states`,
            data,
        );

        return response.data.data.states.map(state => ({
            label: state.name,
            value: state.name,
        }));
    } catch (error) {
        return [];
    }
};

export const getCitiesByCountryAndState = async (
    country: string,
    state: string,
) => {
    const data = {
        country: country.trim(),
        state: state.trim(),
    };
    try {
        const response = await countriesClient.post<CitiesResponse>(
            `/state/cities`,
            data,
        );

        return response.data.data.map(city => ({
            label: city,
            value: city,
        }));
    } catch (error) {
        return [];
    }
};
