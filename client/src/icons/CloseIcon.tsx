import React from 'react';

interface CloseIconProps extends React.SVGProps<SVGSVGElement> {
  color?: string;
  size?: number | string;
}

const CloseIcon: React.FC<CloseIconProps> = ({
  color = '#1B1E28',
  size = 24,
  ...props
}) => {
  // Convert size to a usable format
  const width = typeof size === 'number' ? size : size;
  const height = typeof size === 'number' ? size : size;

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 25 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {/* Cross lines */}
      <path
        d="M9.6875 14.8299L15.3103 9.16992"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.3103 14.8299L9.6875 9.16992"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Rounded square border */}
      <path
        d="M9.52045 22H15.4811C20.4482 22 22.4351 20 22.4351 15V9C22.4351 4 20.4482 2 15.4811 2H9.52045C4.55328 2 2.56641 4 2.56641 9V15C2.56641 20 4.55328 22 9.52045 22Z"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default CloseIcon;
