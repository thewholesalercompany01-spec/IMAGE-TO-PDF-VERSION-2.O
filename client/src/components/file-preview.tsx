import { useState, useEffect } from 'react';
import { X, ChevronUp, ChevronDown, Image, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatFileSize, getImageDimensions, getPdfPageCount } from '@/lib/pdf-utils';
import type { ProcessableFile } from '@shared/schema';

interface FilePreviewProps {
  file: ProcessableFile;
  onRemove: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  showReorder?: boolean;
}

export function FilePreview({ 
  file, 
  onRemove, 
  onMoveUp, 
  onMoveDown, 
  canMoveUp = false, 
  canMoveDown = false,
  showReorder = false 
}: FilePreviewProps) {
  const [dimensions, setDimensions] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFileInfo = async () => {
      setLoading(true);
      try {
        if (file.type && file.type.startsWith('image/')) {
          const { width, height } = await getImageDimensions(file);
          setDimensions(`${width}x${height}`);
        } else if (file.type === 'application/pdf') {
          const pageCount = await getPdfPageCount(file);
          setDimensions(`${pageCount} pages`);
        }
      } catch (error) {
        setDimensions('Unknown');
      } finally {
        setLoading(false);
      }
    };

    loadFileInfo();
  }, [file]);

  const isImage = file.type && file.type.startsWith('image/');
  const isPdf = file.type === 'application/pdf';

  return (
    <div className="file-preview flex items-center p-3 border border-border rounded-lg bg-background transition-all duration-200 hover:shadow-md">
      <div className={cn(
        "w-12 h-12 rounded-lg flex items-center justify-center mr-3",
        isImage && "bg-blue-100",
        isPdf && "bg-red-100"
      )}>
        {isImage ? (
          file.preview ? (
            <img 
              src={file.preview} 
              alt={file.name}
              className="w-10 h-10 object-cover rounded"
              data-testid={`img-preview-${file.id}`}
            />
          ) : (
            <Image className={cn(isImage && "text-blue-600")} size={20} />
          )
        ) : (
          <FileText className={cn(isPdf && "text-red-600")} size={20} />
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate" data-testid={`text-filename-${file.id}`}>
          {file.name}
        </p>
        <p className="text-xs text-muted-foreground" data-testid={`text-fileinfo-${file.id}`}>
          {loading ? 'Loading...' : `${formatFileSize(file.size)} • ${dimensions}`}
        </p>
      </div>
      
      <div className="flex items-center space-x-1">
        {showReorder && (
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={onMoveUp}
              disabled={!canMoveUp}
              className="p-1 h-8 w-8"
              data-testid={`button-move-up-${file.id}`}
              title="Move up"
            >
              <ChevronUp size={16} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onMoveDown}
              disabled={!canMoveDown}
              className="p-1 h-8 w-8"
              data-testid={`button-move-down-${file.id}`}
              title="Move down"
            >
              <ChevronDown size={16} />
            </Button>
          </>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={onRemove}
          className="p-1 h-8 w-8 text-destructive hover:text-destructive/80"
          data-testid={`button-remove-${file.id}`}
          title="Remove"
        >
          <X size={16} />
        </Button>
      </div>
    </div>
  );
}
