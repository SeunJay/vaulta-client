import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

interface BioInfo {
    first_name: string;
    last_name: string;
    middle_name?: string;
    email: string;
    city: string;
}

interface KybSlice {
    activeKybTab: string;
    activeBusinessInfoTab: string;
    activeDirectorsInfoTab: string;
    isEditMode: boolean;
    isDirectorsEditMode: boolean;
    isEntitiesEditMode: boolean;
    activeDirectorId: string;
    activeEntityId: string;
    bioVerificationInfo: BioInfo;
}

const initialState: KybSlice = {
    activeKybTab: "business-info",
    activeBusinessInfoTab: "company-info",
    activeDirectorsInfoTab: "director-info",
    isEditMode: false,
    isDirectorsEditMode: false,
    isEntitiesEditMode: false,
    activeDirectorId: "",
    activeEntityId: "",
    bioVerificationInfo: {
        first_name: "",
        last_name: "",
        middle_name: "",
        email: "",
        city: "",
    },
};

export const kybSlice = createSlice({
    name: "kyb",
    initialState,
    reducers: {
        updateKybEditMode: (
            state: KybSlice,
            action: PayloadAction<boolean>,
        ) => {
            state.isEditMode = action.payload;
        },
        updateKybTab: (state: KybSlice, action: PayloadAction<string>) => {
            state.activeKybTab = action.payload;
        },
        updateDirectorsInfoKybEditMode: (
            state: KybSlice,
            action: PayloadAction<boolean>,
        ) => {
            state.isDirectorsEditMode = action.payload;
        },
        updateEntitiesKybEditMode: (
            state: KybSlice,
            action: PayloadAction<boolean>,
        ) => {
            state.isEntitiesEditMode = action.payload;
        },
        updateBusinessInfoActiveTab: (
            state: KybSlice,
            action: PayloadAction<string>,
        ) => {
            state.activeBusinessInfoTab = action.payload;
        },
        updateDirectorsInfoActiveTab: (
            state: KybSlice,
            action: PayloadAction<string>,
        ) => {
            state.activeDirectorsInfoTab = action.payload;
        },
        updatedActiveDirectorId: (
            state: KybSlice,
            action: PayloadAction<string>,
        ) => {
            state.activeDirectorId = action.payload;
        },
        updatedActiveEntityId: (
            state: KybSlice,
            action: PayloadAction<string>,
        ) => {
            state.activeEntityId = action.payload;
        },
        updatedBioVerificationInfo: (
            state: KybSlice,
            action: PayloadAction<BioInfo>,
        ) => {
            const {
                payload: { first_name, last_name, email, city },
            } = action;
            state.bioVerificationInfo.first_name = first_name;
            state.bioVerificationInfo.last_name = last_name;
            state.bioVerificationInfo.email = email;
            state.bioVerificationInfo.city = city;
        },
    },
});
const { actions, reducer } = kybSlice;
export const {
    updateKybEditMode,
    updateBusinessInfoActiveTab,
    updateDirectorsInfoActiveTab,
    updateDirectorsInfoKybEditMode,
    updatedActiveDirectorId,
    updateEntitiesKybEditMode,
    updatedActiveEntityId,
    updatedBioVerificationInfo,
    updateKybTab,
} = actions;
export const getKybEditMode = (state: RootState): KybSlice => state.kyb;
export const getKybActiveTab = (state: RootState): string =>
    state.kyb.activeKybTab;
export const getBusinessInfoActiveTab = (state: RootState): string =>
    state.kyb.activeBusinessInfoTab;
export const getDirectorsInfoActiveTab = (state: RootState): string =>
    state.kyb.activeDirectorsInfoTab;
export const getActiveDirectorId = (state: RootState): string =>
    state.kyb.activeDirectorId;
export const getActiveEntityId = (state: RootState): string =>
    state.kyb.activeEntityId;
export const getBioVerificationInfo = (state: RootState): BioInfo =>
    state.kyb.bioVerificationInfo;

export default reducer;
