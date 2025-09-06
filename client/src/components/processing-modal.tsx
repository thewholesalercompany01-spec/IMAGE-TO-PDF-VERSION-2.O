import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Loader2 } from 'lucide-react';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';

interface ProcessingModalProps {
  isOpen: boolean;
  progress: number;
  title: string;
  description: string;
}

export function ProcessingModal({ isOpen, progress, title, description }: ProcessingModalProps) {
  return (
    <Dialog open={isOpen}>
      <DialogContent className="sm:max-w-md">
        <VisuallyHidden>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </VisuallyHidden>
        <div className="text-center p-6">
          <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <Loader2 className="w-12 h-12 text-primary animate-spin" data-testid="loading-spinner" />
          </div>
          
          <h3 className="text-lg font-semibold text-foreground mb-2" data-testid="processing-title">
            {title}
          </h3>
          
          <p className="text-sm text-muted-foreground mb-6" data-testid="processing-description">
            {description}
          </p>
          
          <div className="space-y-2">
            <Progress value={progress} className="h-2" data-testid="progress-bar" />
            <p className="text-xs text-muted-foreground" data-testid="progress-text">
              {Math.round(progress)}% Complete
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
