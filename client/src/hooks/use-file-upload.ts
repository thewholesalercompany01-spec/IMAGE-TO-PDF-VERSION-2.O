import { useState, useCallback } from 'react';
import { useToast } from './use-toast';
import type { ProcessableFile, FileProcessingState } from '@shared/schema';
import { imageFileSchema, pdfFileSchema } from '@shared/schema';

interface UseFileUploadOptions {
  accept: 'images' | 'pdfs';
  maxFiles?: number;
  onFilesAdded?: (files: ProcessableFile[]) => void;
}

export function useFileUpload({ accept, maxFiles = 10, onFilesAdded }: UseFileUploadOptions) {
  const [files, setFiles] = useState<ProcessableFile[]>([]);
  const [state, setState] = useState<FileProcessingState>('idle');
  const { toast } = useToast();

  const validateFile = useCallback((file: File): boolean => {
    try {
      if (accept === 'images') {
        imageFileSchema.parse({
          name: file.name,
          size: file.size,
          type: file.type,
          lastModified: file.lastModified,
        });
      } else {
        pdfFileSchema.parse({
          name: file.name,
          size: file.size,
          type: file.type,
          lastModified: file.lastModified,
        });
      }
      return true;
    } catch (error) {
      return false;
    }
  }, [accept]);

  const addFiles = useCallback(async (newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles);
    const validFiles: ProcessableFile[] = [];
    const errors: string[] = [];

    if (files.length + fileArray.length > maxFiles) {
      toast({
        title: 'Too many files',
        description: `Maximum ${maxFiles} files allowed`,
        variant: 'destructive',
      });
      return;
    }

    setState('uploading');

    for (const file of fileArray) {
      if (!validateFile(file)) {
        errors.push(`${file.name}: Invalid file type or size`);
        continue;
      }

      // Check for duplicates
      if (files.some(f => f.name === file.name && f.size === file.size)) {
        errors.push(`${file.name}: File already added`);
        continue;
      }

      const processableFile = Object.assign(file, {
        id: `${file.name}-${file.size}-${Date.now()}`,
      }) as ProcessableFile;

      // Generate preview for images
      if (accept === 'images' && file.type.startsWith('image/')) {
        try {
          processableFile.preview = URL.createObjectURL(file);
        } catch (error) {
          // Silently handle preview creation errors
        }
      }

      validFiles.push(processableFile);
    }

    if (errors.length > 0) {
      toast({
        title: 'Some files were skipped',
        description: errors.slice(0, 3).join('\n'),
        variant: 'destructive',
      });
    }

    if (validFiles.length > 0) {
      setFiles(prev => [...prev, ...validFiles]);
      onFilesAdded?.(validFiles);
      toast({
        title: 'Files added',
        description: `${validFiles.length} file(s) added successfully`,
      });
    }

    setState('idle');
  }, [files, maxFiles, validateFile, accept, onFilesAdded, toast]);

  const removeFile = useCallback((fileId: string) => {
    setFiles(prev => {
      const updatedFiles = prev.filter(f => f.id !== fileId);
      // Clean up preview URLs
      const removedFile = prev.find(f => f.id === fileId);
      if (removedFile?.preview) {
        URL.revokeObjectURL(removedFile.preview);
      }
      return updatedFiles;
    });
  }, []);

  const reorderFiles = useCallback((fromIndex: number, toIndex: number) => {
    setFiles(prev => {
      const newFiles = [...prev];
      const [movedFile] = newFiles.splice(fromIndex, 1);
      newFiles.splice(toIndex, 0, movedFile);
      return newFiles;
    });
  }, []);

  const clearFiles = useCallback(() => {
    files.forEach(file => {
      if (file.preview) {
        URL.revokeObjectURL(file.preview);
      }
    });
    setFiles([]);
  }, [files]);

  return {
    files,
    state,
    addFiles,
    removeFile,
    reorderFiles,
    clearFiles,
    setState,
  };
}
