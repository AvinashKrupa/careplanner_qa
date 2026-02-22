import { useDraggable } from '@dnd-kit/core';
import { Dialog } from '@/components/ui/dialog';
import { X } from 'lucide-react';

interface DraggableDialogProps {
  id: string;
  position: { x: number; y: number };
  handleDialogClose: () => void;
  children: React.ReactNode;
  title: string;
}

export function DraggableDialog({
  id,
  position,
  handleDialogClose,
  ...props
}: DraggableDialogProps): JSX.Element {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : {};
  return (
    <Dialog open={false}>
      <div
        ref={setNodeRef}
        style={{ ...style, left: position.x, top: position.y }}
        className=" fixed flex flex-col items-start justify-center z-50  bg-white shadow-[0_35px_35px_rgba(0,0,0,0.25)] w-150 md:w-100 lg:w-150 p-6 cursor-grab"
      >
        <div
          {...listeners}
          {...attributes}
          style={{ cursor: 'grab' }}
          className="flex space-between align-center w-full"
        >
          <div className="w-[5/6]">
            <h2 className="text-lg font-semibold mb-4">{props.title}</h2>
          </div>
          <button
            className="absolute right-4 text-gray-500 hover:text-gray-700 z-50"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={handleDialogClose}
          >
            <X size={20} />
          </button>
        </div>
        <div
          className="p-0 bg-white rounded-lg  space-y-6 relative"
          style={{ width: '100%' }}
        >
          {props.children}
        </div>
      </div>
    </Dialog>
  );
}
