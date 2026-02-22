import React, { useEffect, useRef, useState } from 'react';

interface DocPreviewProps {
  url: string;
}

const MIN_LOADER_TIME = 1200; // ms – masks white flash

const DocPreview: React.FC<DocPreviewProps> = ({ url }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  const officeViewerUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(
    url,
  )}`;

  useEffect(() => {
    // Block window.open attempts triggered by iframe
    const originalOpen = window.open;
    window.open = () => null;

    return () => {
      window.open = originalOpen;
    };
  }, []);

  const handleLoad = () => {
    // Force minimum loader duration
    setTimeout(() => {
      setLoading(false);
    }, MIN_LOADER_TIME);
  };

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-cpl-error p-8">
          <p className="font-medium mb-2">Error</p>
          <p className="text-sm">
            Failed to load document. Please try downloading it instead.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative h-full w-full"
      onContextMenu={(e) => e.preventDefault()} // disable right-click
    >
      {/* Loader (same as DocxPreview) */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white z-10">
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-cpl-primary-blue border-t-transparent" />
            <span className="text-sm text-cpl-text-dark">
              Loading document...
            </span>
          </div>
        </div>
      )}

      {/* Office Viewer iframe */}
      <iframe
        ref={iframeRef}
        src={officeViewerUrl}
        title="DOC Preview"
        className="w-full h-full border-0 transition-opacity duration-300"
        style={{
          opacity: loading ? 0 : 1,
          pointerEvents: loading ? 'none' : 'auto',
        }}
        onLoad={handleLoad}
        onError={() => {
          setLoading(false);
          setError(true);
        }}
        sandbox="allow-scripts allow-same-origin allow-forms"
      />
    </div>
  );
};

export default DocPreview;
