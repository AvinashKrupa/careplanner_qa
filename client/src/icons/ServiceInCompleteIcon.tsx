interface CalendarIconProps extends React.SVGProps<SVGSVGElement> {
  color?: string;
  size?: number | string;
}

const ServiceInCompleteIcon: React.FC<CalendarIconProps> = ({
  color = 'var(--color-cpl-primary-dark-greyish-blue)',
  size = 24,
  ...props
}) => {
  // Convert size to a usable format
  const width = typeof size === 'number' ? size : size;
  const height = typeof size === 'number' ? size : size;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      {...props}
    >
      <path
        d="M8 1.91663V4.79163"
        stroke={color}
        stroke-width="0.8"
        stroke-miterlimit="10"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M16 1.91663V4.79163"
        stroke={color}
        stroke-width="0.8"
        stroke-miterlimit="10"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M3.5 8.71057H20.5"
        stroke={color}
        stroke-width="0.8"
        stroke-miterlimit="10"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M21 8.14591V16.2917C21 19.1667 19.5 21.0834 16 21.0834H8C4.5 21.0834 3 19.1667 3 16.2917V8.14591C3 5.27091 4.5 3.35425 8 3.35425H16C19.5 3.35425 21 5.27091 21 8.14591Z"
        stroke={color}
        stroke-width="0.8"
        stroke-miterlimit="10"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M5.71423 11.614H11.7142"
        stroke={color}
        stroke-width="0.8"
        stroke-miterlimit="10"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M5.71423 14.114H10.7142"
        stroke={color}
        stroke-width="0.8"
        stroke-miterlimit="10"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <path
        d="M5.71423 16.614H7.71423"
        stroke={color}
        stroke-width="0.8"
        stroke-miterlimit="10"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <rect width="10.5" height="12" transform="translate(13 11)" />
      <path
        d="M21.0635 22.2149C20.5484 22.7301 18.4881 22.7301 18.4881 22.2149C18.4881 20.3931 19.0031 17.6665 19.0031 17.6665L17.5 19.5L16.5 18.5L19.0031 16.0331C19.0031 16.0331 21.5785 15.5178 21.5785 16.0331C21.5785 16.5483 21.5785 21.6997 21.0635 22.2149Z"
        stroke={color}
        stroke-width="0.6"
      />
      <path
        d="M20.5488 12.2993C21.2365 12.2993 21.7939 12.8575 21.7939 13.5454C21.7937 14.2331 21.2364 14.7905 20.5488 14.7905C19.8614 14.7904 19.3039 14.233 19.3037 13.5454C19.3037 12.8576 19.8613 12.2995 20.5488 12.2993Z"
        stroke={color}
        stroke-width="0.6"
      />
      <path
        d="M14.3245 22.635C14.5403 23.1747 15.9122 22.8128 15.9433 22.635C15.9745 22.4572 15.6196 19.3969 15.6196 19.3969L17 20.5L17.5 19.5L15.6196 18.3175C15.6196 18.3175 14.0007 17.9577 14.0007 18.3175C14.0007 18.6774 14.1087 22.0953 14.3245 22.635Z"
        stroke={color}
        stroke-width="0.6"
      />
      <path
        d="M15.0251 15.3804C14.6254 15.3804 14.3005 15.7051 14.3005 16.105C14.3008 16.5047 14.6256 16.8286 15.0251 16.8286C15.4245 16.8284 15.7485 16.5045 15.7488 16.105C15.7488 15.7052 15.4247 15.3806 15.0251 15.3804Z"
        stroke={color}
        stroke-width="0.6"
      />
    </svg>
  );
};

export default ServiceInCompleteIcon;
