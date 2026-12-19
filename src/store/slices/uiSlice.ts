import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type ToastType = 'success' | 'error' | 'info';

export interface ToastData {
    id: string;
    message: string;
    type: ToastType;
}

export interface UIState {
    isPreviewMode: boolean;
    toast: ToastData | null;
}

const initialState: UIState = {
    isPreviewMode: false,
    toast: null
};

const uiSlice = createSlice({
    name: "ui",
    initialState,
    reducers: {
        setPreviewMode: (state, action: PayloadAction<boolean>) => {
            state.isPreviewMode = action.payload;
        },
        showToast: (state, action: PayloadAction<Omit<ToastData, 'id'>>) => {
            state.toast = { ...action.payload, id: crypto.randomUUID() };
        },
        removeToast: (state) => {
            state.toast = null;
        }
    }
});

export const { 
    setPreviewMode, 
    showToast, 
    removeToast 
} = uiSlice.actions;

export default uiSlice.reducer;
