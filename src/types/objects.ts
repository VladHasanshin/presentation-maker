import type { TextObject, ImageObject, SlideObject } from "@/schemas/presentation.js"

type ObjectId = {
    objectId: string
}

type MoveObjectParams = ObjectId & { 
    newX?: number,
    newY?: number
}

type ResizeObjectParams = ObjectId & {
    newWidth?: number, 
    newHeight?: number
}

type UpdateTextObjectStyleParams = ObjectId & {
    newFontFamily?: string, 
    newFontSize?: number, 
    newFontColor?: string
}

type TextObjectInput = Omit<TextObject, 'id' | 'type'>;
type ImageObjectInput = Omit<ImageObject, 'id' | 'type'>;

export type { TextObject, SlideObject, TextObjectInput, ImageObjectInput, MoveObjectParams, ResizeObjectParams, UpdateTextObjectStyleParams }