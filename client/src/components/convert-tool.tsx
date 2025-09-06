import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { UploadZone } from './upload-zone';
import { FilePreview } from './file-preview';
import { ProcessingModal } from './processing-modal';
import { useFileUpload } from '@/hooks/use-file-upload';
import { useToast } from '@/hooks/use-toast';
import { imageToPdf, downloadBlob } from '@/lib/pdf-utils';
import { Wand2, Eye, Settings } from 'lucide-react';
import type { ConversionOptions } from '@shared/schema';

export function ConvertTool() {
  const [conversionOptions, setConversionOptions] = useState<ConversionOptions>({
    pageSize: 'A4',
    quality: 'High',
    autoRotate: false,
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);

  const { toast } = useToast();
  const { files, addFiles, removeFile, clearFiles, state } = useFileUpload({
    accept: 'images',
    maxFiles: 20,
  });

  const handleConvert = async () => {
    if (files.length === 0) {
      toast({
        title: 'No images selected',
        description: 'Please upload at least one image to convert',
        variant: 'destructive',
      });
      return;
    }

    setIsProcessing(true);
    setProgress(0);

    let progressInterval: NodeJS.Timeout | null = null;

    try {
      // Simulate progress updates
      progressInterval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 95) {
            if (progressInterval) clearInterval(progressInterval);
            return 95;
          }
          return prev + Math.random() * 15;
        });
      }, 200);

      const pdfBytes = await imageToPdf(files, conversionOptions);
      
      if (progressInterval) clearInterval(progressInterval);
      setProgress(100);

      // Create and download the PDF
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const filename = `converted-images-${new Date().toISOString().split('T')[0]}.pdf`;
      downloadBlob(blob, filename);

      toast({
        title: 'Conversion complete!',
        description: `${files.length} images converted to PDF successfully`,
      });

      // Clear files after successful conversion
      setTimeout(() => {
        clearFiles();
        setProgress(0);
      }, 1000);

    } catch (error) {
      if (progressInterval) clearInterval(progressInterval);
      toast({
        title: 'Conversion failed',
        description: 'There was an error converting your images. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="convert-title">
          Convert Images to PDF
        </h2>
        <p className="text-muted-foreground" data-testid="convert-description">
          Upload JPG, PNG, JPEG, or BMP files and convert them to a single PDF
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Upload Section */}
        <div className="space-y-6">
          <UploadZone
            accept="images"
            onFilesAdded={(newFiles) => addFiles(newFiles)}
            disabled={state !== 'idle'}
          />

          {/* Conversion Options */}
          <Card>
            <CardContent className="p-6">
              <h4 className="font-semibold text-foreground mb-4 flex items-center">
                <Settings className="w-5 h-5 mr-2 text-muted-foreground" />
                Conversion Options
              </h4>
              
              <div className="space-y-4">
                <div>
                  <Label htmlFor="page-size" className="text-sm font-medium">
                    Page Size
                  </Label>
                  <Select
                    value={conversionOptions.pageSize}
                    onValueChange={(value: ConversionOptions['pageSize']) =>
                      setConversionOptions(prev => ({ ...prev, pageSize: value }))
                    }
                  >
                    <SelectTrigger className="w-full mt-1" data-testid="select-page-size">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A4">A4 (Recommended)</SelectItem>
                      <SelectItem value="Letter">Letter</SelectItem>
                      <SelectItem value="Legal">Legal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="quality" className="text-sm font-medium">
                    Image Quality
                  </Label>
                  <Select
                    value={conversionOptions.quality}
                    onValueChange={(value: ConversionOptions['quality']) =>
                      setConversionOptions(prev => ({ ...prev, quality: value }))
                    }
                  >
                    <SelectTrigger className="w-full mt-1" data-testid="select-quality">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="High">High (Recommended)</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low (Smaller file)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="auto-rotate"
                    checked={conversionOptions.autoRotate}
                    onCheckedChange={(checked) =>
                      setConversionOptions(prev => ({ ...prev, autoRotate: !!checked }))
                    }
                    data-testid="checkbox-auto-rotate"
                  />
                  <Label htmlFor="auto-rotate" className="text-sm">
                    Auto-rotate images
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Preview Section */}
        <div className="space-y-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-foreground flex items-center">
                  <Eye className="w-5 h-5 mr-2 text-muted-foreground" />
                  Preview
                </h4>
                <span className="text-sm text-muted-foreground" data-testid="text-file-count">
                  {files.length} images selected
                </span>
              </div>

              {files.length === 0 ? (
                <div className="text-center py-8" data-testid="empty-state-images">
                  <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center mx-auto mb-3">
                    <Eye className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm text-muted-foreground">No images uploaded yet</p>
                </div>
              ) : (
                <div className="space-y-3" data-testid="image-preview-list">
                  {files.map((file) => (
                    <FilePreview
                      key={file.id}
                      file={file}
                      onRemove={() => removeFile(file.id)}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Convert Button */}
          <Button
            onClick={handleConvert}
            disabled={files.length === 0 || isProcessing}
            className="w-full py-4 text-lg font-semibold bg-primary text-primary-foreground hover:bg-primary/90"
            size="lg"
            data-testid="button-convert"
          >
            <Wand2 className="w-5 h-5 mr-2" />
            Convert to PDF
          </Button>
        </div>
      </div>

      <ProcessingModal
        isOpen={isProcessing}
        progress={progress}
        title="Converting Images..."
        description="Converting your images to PDF format"
      />
    </div>
  );
}
