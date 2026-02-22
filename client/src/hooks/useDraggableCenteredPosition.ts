import { useState, useEffect } from 'react';

interface UseDraggableCenteredPositionProps {
  elementWidth?: number;
  elementHeight?: number;
}

export function useDraggableCenteredPosition({
  elementWidth = 400,
  elementHeight = 200,
}: UseDraggableCenteredPositionProps): {
  position: { x: number; y: number } | null;
  handleDrag: (newX: number, newY: number) => void;
  resetToCenter: () => void;
} {
  const [position, setPosition] = useState<{ x: number; y: number } | null>(
    null,
  );

  // Compute centered position
  const getCenteredPosition = (): { x: number; y: number } => {
    return {
      x: (window.innerWidth - elementWidth) / 2,
      y: (window.innerHeight - elementHeight) / 4,
    };
  };

  // Set initial position to center
  useEffect(() => {
    setPosition(getCenteredPosition());
  }, []);

  // Re-center on window resize
  useEffect(() => {
    const handleResize = (): void => {
      setPosition(getCenteredPosition());
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Handle drag logic
  const handleDrag = (newX: number, newY: number): void => {
    setPosition((prev) => {
      if (!prev) return { x: newX, y: newY };
      return { x: prev.x + newX, y: prev.y + newY };
    });
  };

  // Reset position to center (e.g., when reopened)
  const resetToCenter = (): void => {
    setPosition(getCenteredPosition());
  };

  return { position, handleDrag, resetToCenter };
}
