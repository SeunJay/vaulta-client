import axios from "axios";

export const countriesAxiosClient = axios.create({
    baseURL: "https://api.countrystatecity.in/v1/countries",
    timeout: 10000,
    timeoutErrorMessage: "Request timeout",
    headers: {
        "X-CSCAPI-KEY": process.env.NEXT_PUBLIC_COUNTRIES_API_KEY,
    },
});

export const countriesClient = axios.create({
    baseURL: "https://countriesnow.space/api/v0.1/countries/",
    timeout: 10000,
    timeoutErrorMessage: "Request timeout",
});
