import { createSlice, current, type PayloadAction } from '@reduxjs/toolkit';
import type { Presentation } from "../../types/presentation.js";
import type { Slide } from '../../types/slide.js'
import type { 
    TextObjectInput, 
    ImageObjectInput, 
    MoveObjectParams,
    ResizeObjectParams,
    UpdateTextObjectStyleParams
} from '../../types/objects.js';
import type { GradientParams } from '../../types/slide.js';

import { 
    addSlide as addSlideFn, 
    removeSlides as removeSlidesFn,
    moveSlide as moveSlideFn,
    setActiveSlide as setActiveSlideFn,
    duplicateSlide as duplicateSlideFn,
    clearSlideBackground as clearSlideBackgroundFn,
    setSlideBackgroundColor as setSlideBackgroundColorFn,
    setSlideBackgroundGradient as setSlideBackgroundGradientFn,
    setSlideBackgroundImage as setSlideBackgroundImageFn  
} from '../../functions/slide.js';

import {
    addTextObject as addTextObjectFn,
    addImageObject as addImageObjectFn,
    removeObjects as removeObjectsFn,
    moveObjects as moveObjectsFn,
    resizeObjects as resizeObjectsFn,
    updateTextObjectStyle as updateTextObjectStyleFn,
    updateTextContent as updateTextContentFn,
} from '../../functions/objects.js'

import {
    updatePresentationName as updatePresentationNameFn,
} from '../../functions/presentation.js';

export interface PresentationState {
    presentation: Presentation | null;
    version: number | null;
}

const initialState: PresentationState = {
    presentation: null,
    version: null
}

type SlideTransform = (slide: Slide) => Slide;

function updateActiveSlide(state: PresentationState, transform: SlideTransform): void {
    if (!state.presentation || !state.presentation.activeSlide) return;
    const activeId = state.presentation.activeSlide;
    state.presentation.slides = state.presentation.slides.map(
        (slide) => slide.id === activeId ? transform(current(slide)) : slide
    );
}

const presentationSlice = createSlice({
    name: 'presentation',
    initialState,
    reducers: {
        setPresentation: (state, action: PayloadAction<Presentation>) => {
            state.presentation = action.payload;
        },
        setVersion: (state, action: PayloadAction<number | null>) => {
            state.version = action.payload;
        },
        setActiveSlide: (state, action: PayloadAction<string>) => {
            if (!state.presentation) return;
            state.presentation = setActiveSlideFn(current(state.presentation), action.payload);
        },
        updatePresentationName: (state, action: PayloadAction<string>) => {
            if (!state.presentation) return;
            state.presentation = updatePresentationNameFn(current(state.presentation), action.payload);
        },
        addSlide: (state, action: PayloadAction<{ slideName?: string }>) => {
            if (!state.presentation) return;
            state.presentation = addSlideFn(current(state.presentation), action.payload.slideName);
        },
        removeSlides: (state, action: PayloadAction<{ slideIds: string[] }>) => {
            if (!state.presentation) return;
            state.presentation = removeSlidesFn(current(state.presentation), action.payload.slideIds);
        },
        moveSlide: (state, action: PayloadAction<{ slideId: string; newIndex: number }>) => {
            if (!state.presentation) return;
            state.presentation = moveSlideFn(current(state.presentation), action.payload.slideId, action.payload.newIndex);
        },
        duplicateSlide: (state, action: PayloadAction<{ slideId: string }>) => {
            if (!state.presentation) return;
            state.presentation = duplicateSlideFn(current(state.presentation), action.payload.slideId);
        },
        setSlideBackgroundColor: (state, action: PayloadAction<string>) => {
            updateActiveSlide(state, (slide) => setSlideBackgroundColorFn(slide, action.payload));
        },
        setSlideBackgroundImage: (state, action: PayloadAction<string>) => {
            updateActiveSlide(state, (slide) => setSlideBackgroundImageFn(slide, action.payload));
        },
        setSlideBackgroundGradient: (state, action: PayloadAction<GradientParams>) => {
            updateActiveSlide(state, (slide) => setSlideBackgroundGradientFn(slide, action.payload));
        },
        clearSlideBackground: (state) => {
            updateActiveSlide(state, clearSlideBackgroundFn);
        },
        addTextObject: (state, action: PayloadAction<TextObjectInput>) => {
            updateActiveSlide(state, (slide) => addTextObjectFn(slide, action.payload));
        },
        addImageObject: (state, action: PayloadAction<ImageObjectInput>) => {
            updateActiveSlide(state, (slide) => addImageObjectFn(slide, action.payload));
        },
        moveObjects: (state, action: PayloadAction<MoveObjectParams[]>) => {
            updateActiveSlide(state, (slide) => moveObjectsFn(slide, action.payload));
        },
        resizeObjects: (state, action: PayloadAction<ResizeObjectParams[]>) => {
            updateActiveSlide(state, (slide) => resizeObjectsFn(slide, action.payload));
        },
        removeObjects: (state, action: PayloadAction<string[]>) => {
            updateActiveSlide(state, (slide) => removeObjectsFn(slide, action.payload));
        },
        updateTextObjectStyle: (state, action: PayloadAction<UpdateTextObjectStyleParams>) => {
            updateActiveSlide(state, (slide) => updateTextObjectStyleFn(slide, action.payload));
        },
        updateTextContent: (state, action: PayloadAction<{ objectId: string; text: string }>) => {
            updateActiveSlide(state, (slide) => updateTextContentFn(slide, action.payload));
        },
    }
});

export const {
  setPresentation,
  setVersion,
  setActiveSlide,
  updatePresentationName,
  addSlide,
  removeSlides,
  moveSlide,
  duplicateSlide,
  setSlideBackgroundColor,
  setSlideBackgroundImage,
  setSlideBackgroundGradient,
  clearSlideBackground,
  addTextObject,
  addImageObject,
  moveObjects,
  resizeObjects,
  removeObjects,
  updateTextObjectStyle,
  updateTextContent,
} = presentationSlice.actions;

export default presentationSlice.reducer;
