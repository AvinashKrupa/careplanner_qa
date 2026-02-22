import React, { useState, useEffect } from 'react';
import mammoth from 'mammoth';
import { ScrollArea } from '@/components/ui/scroll-area';

interface DocxPreviewProps {
  url: string;
  fileName: string;
}

const DocxPreview: React.FC<DocxPreviewProps> = ({ url, fileName }) => {
  const [htmlContent, setHtmlContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadDocx = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch the file
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Failed to fetch document');
        }

        // Convert to ArrayBuffer
        const arrayBuffer = await response.arrayBuffer();

        // Convert DOCX to HTML
        const result = await mammoth.convertToHtml({ arrayBuffer });
        setHtmlContent(result.value);

        if (result.messages.length > 0) {
          console.warn('Conversion warnings:', result.messages);
        }
      } catch (err) {
        console.error('Error loading DOCX:', err);
        setError('Failed to load document. Please try downloading it instead.');
      } finally {
        setLoading(false);
      }
    };

    loadDocx();
  }, [url]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-cpl-primary-blue border-t-transparent" />
          <span className="text-sm text-cpl-text-dark">
            Loading document...
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-cpl-error p-8">
          <p className="font-medium mb-2">Error</p>
          <p className="text-sm">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full w-full">
      <div className="bg-white p-8 max-w-4xl mx-auto">
        <div
          className="prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: htmlContent }}
          style={{
            fontFamily: 'Arial, sans-serif',
            lineHeight: '1.6',
            color: 'var(--color-cpl-text-dark)',
          }}
        />
      </div>
    </ScrollArea>
  );
};

export default DocxPreview;
