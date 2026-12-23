import { createSelector } from '@reduxjs/toolkit';
import type { Slide } from '@/types/slide.js';
import type { RootState } from './index.js';

const EMPTY_SLIDES: Slide[] = [];

export const getPresentation = (state: RootState) => state.presentation.presentation;
export const getHasPresentation = (state: RootState) => state.presentation.presentation !== null;
export const getPresentationName = (state: RootState) => state.presentation.presentation?.name ?? '';
export const getActiveSlideId = (state: RootState) => state.presentation.activeSlideId;
export const getSlides = (state: RootState) => state.presentation.presentation?.slides ?? EMPTY_SLIDES;

export const getActiveSlide = createSelector(
    [getPresentation, getActiveSlideId],
    (presentation, activeSlideId) => {
        if (!presentation || !activeSlideId) return null;
        return presentation.slides.find((slide) => slide.id === activeSlideId) ?? null;
    }
);

export const getPreview = (state: RootState) => state.ui.isPreviewMode;
export const getCanUndo = (state: RootState) => state.history.canUndo;
export const getCanRedo = (state: RootState) => state.history.canRedo;

export const getToast = (state: RootState) => state.ui.toast;
