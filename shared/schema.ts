import { z } from "zod";

// File types for validation
export const imageFileSchema = z.object({
  name: z.string(),
  size: z.number().max(10 * 1024 * 1024), // 10MB max
  type: z.enum(['image/jpeg', 'image/jpg', 'image/png', 'image/bmp']),
  lastModified: z.number(),
});

export const pdfFileSchema = z.object({
  name: z.string(),
  size: z.number().max(50 * 1024 * 1024), // 50MB max
  type: z.literal('application/pdf'),
  lastModified: z.number(),
});

// Conversion options
export const conversionOptionsSchema = z.object({
  pageSize: z.enum(['A4', 'Letter', 'Legal', 'Custom']).default('A4'),
  quality: z.enum(['High', 'Medium', 'Low']).default('High'),
  autoRotate: z.boolean().default(false),
});

// Merge options
export const mergeOptionsSchema = z.object({
  filename: z.string().default('merged-document.pdf'),
  addBookmarks: z.boolean().default(true),
  preserveMetadata: z.boolean().default(false),
});

// File processing state
export const fileProcessingStateSchema = z.enum([
  'idle',
  'uploading',
  'processing',
  'completed',
  'error'
]);

export type ImageFile = z.infer<typeof imageFileSchema>;
export type PdfFile = z.infer<typeof pdfFileSchema>;
export type ConversionOptions = z.infer<typeof conversionOptionsSchema>;
export type MergeOptions = z.infer<typeof mergeOptionsSchema>;
export type FileProcessingState = z.infer<typeof fileProcessingStateSchema>;

// Extended file interface for internal use
export interface ProcessableFile extends File {
  id: string;
  preview?: string;
  pages?: number;
}
