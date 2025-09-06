import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { UploadZone } from './upload-zone';
import { FilePreview } from './file-preview';
import { ProcessingModal } from './processing-modal';
import { useFileUpload } from '@/hooks/use-file-upload';
import { useToast } from '@/hooks/use-toast';
import { mergePdfs, downloadBlob } from '@/lib/pdf-utils';
import { Layers, List, Settings } from 'lucide-react';
import type { MergeOptions } from '@shared/schema';

export function MergeTool() {
  const [mergeOptions, setMergeOptions] = useState<MergeOptions>({
    filename: 'merged-document.pdf',
    addBookmarks: true,
    preserveMetadata: false,
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const { toast } = useToast();
  const { files, addFiles, removeFile, reorderFiles, clearFiles, state } = useFileUpload({
    accept: 'pdfs',
    maxFiles: 10,
  });

  const handleMerge = async () => {
    if (files.length < 2) {
      toast({
        title: 'Need more files',
        description: 'Please upload at least 2 PDF files to merge',
        variant: 'destructive',
      });
      return;
    }

    setIsProcessing(true);
    setProgress(0);

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 95) {
            clearInterval(progressInterval);
            return 95;
          }
          return prev + Math.random() * 10;
        });
      }, 300);

      const pdfBytes = await mergePdfs(files, mergeOptions);
      
      clearInterval(progressInterval);
      setProgress(100);

      // Create and download the merged PDF
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      downloadBlob(blob, mergeOptions.filename);

      toast({
        title: 'Merge complete!',
        description: `${files.length} PDF files merged successfully`,
      });

      // Clear files after successful merge
      setTimeout(() => {
        clearFiles();
        setProgress(0);
      }, 1000);

    } catch (error) {
      toast({
        title: 'Merge failed',
        description: 'There was an error merging your PDFs. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleMoveUp = (index: number) => {
    if (index > 0) {
      reorderFiles(index, index - 1);
    }
  };

  const handleMoveDown = (index: number) => {
    if (index < files.length - 1) {
      reorderFiles(index, index + 1);
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="merge-title">
          Merge PDF Files
        </h2>
        <p className="text-muted-foreground" data-testid="merge-description">
          Combine multiple PDF files into a single document
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Upload Section */}
        <div className="space-y-6">
          <UploadZone
            accept="pdfs"
            onFilesAdded={(newFiles) => addFiles(newFiles)}
            disabled={state !== 'idle'}
          />

          {/* Merge Options */}
          <Card>
            <CardContent className="p-6">
              <h4 className="font-semibold text-foreground mb-4 flex items-center">
                <Settings className="w-5 h-5 mr-2 text-muted-foreground" />
                Merge Options
              </h4>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="filename" className="text-sm font-medium">
                    Output Filename
                  </Label>
                  <Input
                    id="filename"
                    value={mergeOptions.filename}
                    onChange={(e) =>
                      setMergeOptions(prev => ({ ...prev, filename: e.target.value }))
                    }
                    className="w-full mt-1"
                    data-testid="input-filename"
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="add-bookmarks"
                      checked={mergeOptions.addBookmarks}
                      onCheckedChange={(checked) =>
                        setMergeOptions(prev => ({ ...prev, addBookmarks: !!checked }))
                      }
                      data-testid="checkbox-bookmarks"
                    />
                    <Label htmlFor="add-bookmarks" className="text-sm">
                      Add bookmarks from file names
                    </Label>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="preserve-metadata"
                      checked={mergeOptions.preserveMetadata}
                      onCheckedChange={(checked) =>
                        setMergeOptions(prev => ({ ...prev, preserveMetadata: !!checked }))
                      }
                      data-testid="checkbox-metadata"
                    />
                    <Label htmlFor="preserve-metadata" className="text-sm">
                      Preserve metadata
                    </Label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* PDF List Section */}
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-foreground flex items-center">
                  <List className="w-5 h-5 mr-2 text-muted-foreground" />
                  PDF Files
                </h4>
                <span className="text-sm text-muted-foreground" data-testid="text-pdf-count">
                  {files.length} files selected
                </span>
              </div>

              {files.length === 0 ? (
                <div className="text-center py-8" data-testid="empty-state-pdfs">
                  <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center mx-auto mb-3">
                    <List className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">No PDF files uploaded yet</p>
                </div>
              ) : (
                <div className="space-y-3" data-testid="pdf-preview-list">
                  {files.map((file, index) => (
                    <FilePreview
                      key={file.id}
                      file={file}
                      onRemove={() => removeFile(file.id)}
                      onMoveUp={() => handleMoveUp(index)}
                      onMoveDown={() => handleMoveDown(index)}
                      canMoveUp={index > 0}
                      canMoveDown={index < files.length - 1}
                      showReorder={true}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Merge Button */}
          <Button
            onClick={handleMerge}
            disabled={files.length < 2 || isProcessing}
            className="w-full py-4 text-lg font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
            size="lg"
            data-testid="button-merge"
          >
            <Layers className="w-5 h-5 mr-2" />
            Merge PDFs
          </Button>
        </div>
      </div>

      <ProcessingModal
        isOpen={isProcessing}
        progress={progress}
        title="Merging PDFs..."
        description="Combining your PDF files into one document"
      />
    </div>
  );
}
