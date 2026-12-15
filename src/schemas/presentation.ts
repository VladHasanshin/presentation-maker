import { z } from 'zod';

export const BackgroundSchema = z.discriminatedUnion('type', [
    z.object({ type: z.literal('color'), color: z.string() }),
    z.object({ type: z.literal('image'), src: z.string() }),
    z.object({ type: z.literal('gradient'), colors: z.array(z.string()), angle: z.number().optional(), gradientType: z.enum(['linear', 'radial']).optional() })
]).optional();

const BaseObjectSchema = z.object({
    x: z.number(),
    y: z.number(),
    width: z.number(),
    height: z.number()
});

export const TextObjectSchema = BaseObjectSchema.extend({
    type: z.literal('text'),
    id: z.string(),
    text: z.string(),
    fontFamily: z.string(),
    fontSize: z.number(),
    fontColor: z.string()
});

export const ImageObjectSchema = BaseObjectSchema.extend({
    type: z.literal('image'),
    id: z.string(),
    src: z.string()
});

export const SlideObjectSchema = z.discriminatedUnion('type', [TextObjectSchema, ImageObjectSchema]);

export const SlideSchema = z.object({
    id: z.string(),
    name: z.string(),
    slideObjects: z.array(SlideObjectSchema), 
    background: BackgroundSchema
});

export const PresentationSchema = z.object({
    id: z.string(),
    name: z.string().min(1).max(200),
    slides: z.array(SlideSchema),
    activeSlide: z.string().nullable(),
    updatedAt: z.string().optional()
});

export type Background = z.infer<typeof BackgroundSchema>;
export type TextObject = z.infer<typeof TextObjectSchema>;
export type ImageObject = z.infer<typeof ImageObjectSchema>;
export type SlideObject = z.infer<typeof SlideObjectSchema>;
export type Slide = z.infer<typeof SlideSchema>;
export type Presentation = z.infer<typeof PresentationSchema>;