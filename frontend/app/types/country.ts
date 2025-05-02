export interface State {
    id: number;
    name: string;
    iso2: string;
}

export interface City {
    id: number;
    name: string;
    latitude: string;
    longitude: string;
}

export interface CountryState {
    label: string;
    value: string;
    stateCode: string;
}

export interface CountriesResponse {
    error: boolean;
    msg: string;
    data: {
        iso2: string;
        iso3: string;
        country: string;
    }[];
}

export interface StatesResponse {
    error: boolean;
    msg: string;
    data: {
        name: string;
        iso3: string;
        iso2: string;
        states: { name: string; state_code: string }[];
    };
}

export interface CitiesResponse {
    error: boolean;
    msg: string;
    data: string[];
}
