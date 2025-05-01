import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

interface KybSlice {
    activeBusinessInfoTab: string;
    activeDirectorsInfoTab: string;
    isEditMode: boolean;
    isDirectorsEditMode: boolean;
    isEntitiesEditMode: boolean;
    isDirectorApprovalModalOpen: boolean;
    isEntityApprovalModalOpen: boolean;
    isDirectorReviewModalOpen: boolean;
    isEntityReviewModalOpen: boolean;
    isDirectorInfoApprovalSuccessful: boolean;
    isDirectorInfoReviewSuccessful: boolean;
    activeDirectorId: string;
    activeEntityId: string;
}
const initialState: KybSlice = {
    activeBusinessInfoTab: "company-info",
    activeDirectorsInfoTab: "director-info",
    isEditMode: false,
    isDirectorsEditMode: false,
    isEntitiesEditMode: false,
    isDirectorApprovalModalOpen: false,
    isEntityApprovalModalOpen: false,
    isDirectorReviewModalOpen: false,
    isEntityReviewModalOpen: false,
    isDirectorInfoApprovalSuccessful: false,
    isDirectorInfoReviewSuccessful: false,
    activeDirectorId: "",
    activeEntityId: "",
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
        updateDirectorApprovalModalStatus: (
            state: KybSlice,
            action: PayloadAction<boolean>,
        ) => {
            state.isDirectorApprovalModalOpen = action.payload;
        },
        updateDirectorReviewModalStatus: (
            state: KybSlice,
            action: PayloadAction<boolean>,
        ) => {
            state.isDirectorReviewModalOpen = action.payload;
        },
        updateEntityApprovalModalStatus: (
            state: KybSlice,
            action: PayloadAction<boolean>,
        ) => {
            state.isEntityApprovalModalOpen = action.payload;
        },
        updateEntityReviewModalStatus: (
            state: KybSlice,
            action: PayloadAction<boolean>,
        ) => {
            state.isEntityReviewModalOpen = action.payload;
        },
        updateDirectorInfoReviewStatus: (
            state: KybSlice,
            action: PayloadAction<boolean>,
        ) => {
            state.isDirectorInfoReviewSuccessful = action.payload;
        },
        updateDirectorInfoApprovalStatus: (
            state: KybSlice,
            action: PayloadAction<boolean>,
        ) => {
            state.isDirectorInfoApprovalSuccessful = action.payload;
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
    },
});
const { actions, reducer } = kybSlice;
export const {
    updateKybEditMode,
    updateBusinessInfoActiveTab,
    updateDirectorsInfoActiveTab,
    updateDirectorsInfoKybEditMode,
    updatedActiveDirectorId,
    updateDirectorApprovalModalStatus,
    updateDirectorInfoReviewStatus,
    updateDirectorInfoApprovalStatus,
    updateDirectorReviewModalStatus,
    updateEntitiesKybEditMode,
    updatedActiveEntityId,
    updateEntityApprovalModalStatus,
    updateEntityReviewModalStatus,
} = actions;
export const getKybEditMode = (state: RootState): KybSlice => state.kyb;
export const getBusinessInfoActiveTab = (state: RootState): string =>
    state.kyb.activeBusinessInfoTab;
export const getDirectorsInfoActiveTab = (state: RootState): string =>
    state.kyb.activeDirectorsInfoTab;
export const getActiveDirectorId = (state: RootState): string =>
    state.kyb.activeDirectorId;
export const getActiveEntityId = (state: RootState): string =>
    state.kyb.activeEntityId;
export const getDirectorApprovalModalStatus = (state: RootState): boolean =>
    state.kyb.isDirectorApprovalModalOpen;
export const getDirectorReviewModalStatus = (state: RootState): boolean =>
    state.kyb.isDirectorReviewModalOpen;
export const getEntityApprovalModalStatus = (state: RootState): boolean =>
    state.kyb.isEntityApprovalModalOpen;
export const getEntityReviewModalStatus = (state: RootState): boolean =>
    state.kyb.isEntityReviewModalOpen;
export const getDirectorReviewStatus = (state: RootState): boolean =>
    state.kyb.isDirectorInfoReviewSuccessful;
export const getDirectorInfoApprovalStatus = (state: RootState): boolean =>
    state.kyb.isDirectorInfoApprovalSuccessful;

export default reducer;
