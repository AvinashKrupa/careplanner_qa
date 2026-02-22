import * as React from 'react';
import { useState } from 'react';

interface ControlTooltipProps {
  text: string;
  children: React.ReactNode;
}

/**
 * ControlTooltip Component
 *
 * Provides a tooltip that appears on hover to explain what a control does,
 * helping maintain a compact UI while preserving helpful information.
 */
const ControlTooltip: React.FC<ControlTooltipProps> = ({ text, children }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}
      {isHovered && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            color: 'white',
            padding: '6px 10px',
            borderRadius: '4px',
            fontSize: '12px',
            whiteSpace: 'nowrap',
            zIndex: 1000,
            marginBottom: '5px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            maxWidth: '250px',
            textAlign: 'center',
          }}
        >
          {text}
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              width: 0,
              height: 0,
              borderLeft: '5px solid transparent',
              borderRight: '5px solid transparent',
              borderTop: '5px solid rgba(0, 0, 0, 0.8)',
            }}
          />
        </div>
      )}
    </div>
  );
};

export default ControlTooltip;
