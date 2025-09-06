import { useCallback } from 'react';
import { useDropzone, type Accept } from 'react-dropzone';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Upload, Image, FileText } from 'lucide-react';

interface UploadZoneProps {
  accept: 'images' | 'pdfs';
  onFilesAdded: (files: File[]) => void;
  className?: string;
  disabled?: boolean;
}

export function UploadZone({ accept, onFilesAdded, className, disabled = false }: UploadZoneProps) {
  const acceptedTypes: Accept = accept === 'images' 
    ? { 'image/*': ['.jpg', '.jpeg', '.png', '.bmp'] }
    : { 'application/pdf': ['.pdf'] };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (!disabled) {
      onFilesAdded(acceptedFiles);
    }
  }, [onFilesAdded, disabled]);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: acceptedTypes,
    noClick: true,
    disabled,
  });

  const IconComponent = accept === 'images' ? Image : FileText;
  const title = accept === 'images' ? 'Drop images here' : 'Drop PDF files here';
  const subtitle = accept === 'images' ? 'Choose Images' : 'Choose PDFs';
  const supportedFormats = accept === 'images' 
    ? 'Supported: JPG, PNG, JPEG, BMP • Max 10MB per file'
    : 'PDF files only • Max 50MB per file';

  return (
    <div
      {...getRootProps()}
      className={cn(
        "bg-card rounded-xl border-2 border-dashed border-border p-8 text-center transition-colors cursor-pointer",
        "hover:border-primary/50",
        isDragActive && "drag-over",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      data-testid={`upload-zone-${accept}`}
    >
      <input {...getInputProps()} data-testid={`file-input-${accept}`} />
      
      <div className="mb-4">
        <div className="w-16 h-16 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
          <Upload className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="upload-title">
          {title}
        </h3>
        <p className="text-sm text-muted-foreground mb-4" data-testid="upload-subtitle">
          or click to browse files
        </p>
        <Button 
          onClick={open}
          disabled={disabled}
          className="bg-primary text-primary-foreground hover:bg-primary/90"
          data-testid={`button-choose-${accept}`}
        >
          <IconComponent className="w-4 h-4 mr-2" />
          {subtitle}
        </Button>
      </div>
      <div className="text-xs text-muted-foreground" data-testid="supported-formats">
        {supportedFormats}
      </div>
    </div>
  );
}
