import type { Slide, Background } from '../schemas/presentation.js';

type GradientBackground = Extract<Background, { type: 'gradient' }>;

type GradientParams = Omit<GradientBackground, 'type'>;

export type { Slide, Background, GradientParams };
