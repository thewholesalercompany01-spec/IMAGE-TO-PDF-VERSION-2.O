import { useState } from 'react';
import { ConvertTool } from '@/components/convert-tool';
import { MergeTool } from '@/components/merge-tool';
import { Button } from '@/components/ui/button';
import { FileText, Image, Shield, Zap } from 'lucide-react';

type ActiveTool = 'convert' | 'merge';

export default function Home() {
  const [activeTool, setActiveTool] = useState<ActiveTool>('convert');

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <FileText className="text-primary-foreground" size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground" data-testid="app-title">
                  ConvertifyAJ
                </h1>
                <p className="text-sm text-muted-foreground" data-testid="app-subtitle">
                  Convert & Merge with Ease
                </p>
              </div>
            </div>
            <div className="hidden sm:flex items-center space-x-4 text-sm text-muted-foreground">
              <span className="flex items-center" data-testid="feature-secure">
                <Shield className="w-4 h-4 mr-2" />
                100% Secure
              </span>
              <span className="flex items-center" data-testid="feature-fast">
                <Zap className="w-4 h-4 mr-2" />
                Fast Processing
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Tool Selection Tabs */}
        <div className="flex justify-center mb-8">
          <div className="bg-card rounded-lg p-1 border border-border shadow-sm">
            <Button
              variant={activeTool === 'convert' ? 'default' : 'ghost'}
              onClick={() => setActiveTool('convert')}
              className="px-6 py-3 text-sm font-medium"
              data-testid="tab-convert"
            >
              <Image className="w-4 h-4 mr-2" />
              Image to PDF
            </Button>
            <Button
              variant={activeTool === 'merge' ? 'default' : 'ghost'}
              onClick={() => setActiveTool('merge')}
              className="px-6 py-3 text-sm font-medium"
              data-testid="tab-merge"
            >
              <FileText className="w-4 h-4 mr-2" />
              Merge PDFs
            </Button>
          </div>
        </div>

        {/* Tool Sections */}
        {activeTool === 'convert' ? <ConvertTool /> : <MergeTool />}
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-semibold text-foreground mb-3" data-testid="footer-title">
                ConvertifyAJ
              </h3>
              <p className="text-sm text-muted-foreground" data-testid="footer-description">
                Convert and merge PDF files with ease. Fast, secure, and user-friendly.
              </p>
            </div>
            <div>
              <h4 className="font-medium text-foreground mb-3" data-testid="features-title">
                Features
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li data-testid="feature-convert">• Image to PDF conversion</li>
                <li data-testid="feature-merge">• PDF merging</li>
                <li data-testid="feature-drag-drop">• Drag & drop interface</li>
                <li data-testid="feature-processing">• Fast processing</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-foreground mb-3" data-testid="security-title">
                Security
              </h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li data-testid="security-client">• 100% client-side processing</li>
                <li data-testid="security-no-upload">• No file uploads to servers</li>
                <li data-testid="security-privacy">• Complete privacy</li>
                <li data-testid="security-reliable">• Secure & reliable</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-4 text-center">
            <p className="text-sm text-muted-foreground" data-testid="copyright">
              &copy; 2024 ConvertifyAJ. Built with modern web technologies.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
