import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
    getPresentations,
    getPresentation,
    savePresentation,
    deletePresentation
} from '../../services/presentation.js';
import { toUserMessage, type ApiError } from "@/services/errors";
import type { Presentation } from '@/types/presentation.js';

export const fetchPresentations = createAsyncThunk(
    'server/fetchPresentations',
    async () => await getPresentations(),
    { serializeError: (error) => error as ApiError }
);

export const fetchPresentation = createAsyncThunk(
    'server/fetchPresentation',
    async (id: string) => await getPresentation(id),
    { serializeError: (error) => error as ApiError }
);

export const savePresentationAsync = createAsyncThunk(
    'server/savePresentation',
    async (presentation: Presentation) => await savePresentation(presentation),
    { serializeError: (error) => error as ApiError }
);

export const removePresentation = createAsyncThunk(
    'server/removePresentation',
    async (id: string) => await deletePresentation(id),
    { serializeError: (error) => error as ApiError }
);

export type ServerStatus = 'idle' | 'loading' | 'saving' | 'error';

export interface ServerState {
    status: ServerStatus;
    error: string | null
};

const initialState: ServerState = {
    status: 'idle',
    error: null
};

const serverSlice = createSlice({
    name: 'server',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => 
        builder
            .addCase(fetchPresentations.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchPresentations.fulfilled, (state) => {
                state.status = 'idle'
            })
            .addCase(fetchPresentations.rejected, (state, action) => {
                state.status = 'error';
                state.error = toUserMessage(action.error, 'Ошибка загрузки презентаций');
            })
            .addCase(fetchPresentation.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchPresentation.fulfilled, (state) => {
                state.status = 'idle';
            })
            .addCase(fetchPresentation.rejected, (state, action) => {
                state.status = 'error';
                state.error = toUserMessage(action.error, 'Ошибка загрузки презентации');
            })
            .addCase(savePresentationAsync.pending, (state) => {
                state.status = 'saving';
            })
            .addCase(savePresentationAsync.fulfilled, (state) => {
                state.status = 'idle';
            })
            .addCase(savePresentationAsync.rejected, (state, action) => {
                state.status = 'error';
                state.error = toUserMessage(action.error, 'Ошибка сохранения презентации')
            })
            .addCase(removePresentation.pending, (state) => {
                state.status = 'saving';
            })
            .addCase(removePresentation.fulfilled, (state) => {
                state.status = 'idle';
            })
            .addCase(removePresentation.rejected, (state, action) => {
                state.status = 'error';
                state.error = toUserMessage(action.error, 'Ошибка удаления презентации');
            })
});

export const { clearError } = serverSlice.actions;
export default serverSlice.reducer;