interface CancelCalenarIconProps extends React.SVGProps<SVGSVGElement> {
  color?: string | null;
  size?: number | string | null;
}

const CancelCalenarIcon: React.FC<CancelCalenarIconProps> = ({
  color = 'var(--color-cpl-primary-greyish-blue)',
  size = 24,
  ...props
}: CancelCalenarIconProps) => {
  // Convert size to a usable format
  const width = typeof size === 'number' ? size : size;
  const height = typeof size === 'number' ? size : size;

  return (
    <>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={width}
        height={height}
        viewBox="0 0 25 26"
        fill="none"
        {...props}
      >
        <path
          d="M12.5 23.918C9.72368 23.918 5.4445 23.9849 3.40081 23.918C1.35712 23.8511 1.02588 22.7778 1.02588 21.2754C1.02588 19.7731 1.02588 5.621 1.02588 5.621C1.02588 3.01191 1.44445 2.77778 3.90255 2.77777C6.36066 2.77777 16.7807 2.77777 19.557 2.77777C22.3333 2.77778 22.3333 3.34643 22.3333 5.621C22.3333 7.89557 22.3333 13 22.3333 13"
          stroke={color}
          strokeLinecap="round"
        />
        <line
          x1="22.3334"
          y1="7.72223"
          x2="1.00004"
          y2="7.72223"
          stroke={color}
        />
        <path
          d="M4.55554 11.6667H13.4444"
          stroke={color}
          strokeWidth="0.8"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M4.55554 14.3333H11.6667"
          stroke={color}
          strokeWidth="0.8"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M4.55554 17H9.88888"
          stroke={color}
          strokeWidth="0.8"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M5.44446 1V4.55556"
          stroke={color}
          strokeWidth="1.5"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M17.8888 1V4.55556"
          stroke={color}
          strokeWidth="1.5"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="18.3333"
          cy="19.3333"
          r="5.83333"
          fill="#F25858"
          stroke="white"
        />
        <path
          d="M20.7009 21.2366C20.7625 21.2983 20.7972 21.3819 20.7972 21.469C20.7972 21.5562 20.7625 21.6398 20.7009 21.7015C20.6392 21.7631 20.5556 21.7977 20.4685 21.7977C20.3813 21.7977 20.2977 21.7631 20.236 21.7015L18.5 19.9649L16.7634 21.7009C16.7017 21.7626 16.6181 21.7972 16.531 21.7972C16.4438 21.7972 16.3602 21.7626 16.2985 21.7009C16.2369 21.6393 16.2023 21.5557 16.2023 21.4685C16.2023 21.3813 16.2369 21.2977 16.2985 21.2361L18.0351 19.5L16.2991 17.7634C16.2374 17.7018 16.2028 17.6182 16.2028 17.531C16.2028 17.4438 16.2374 17.3602 16.2991 17.2986C16.3607 17.2369 16.4443 17.2023 16.5315 17.2023C16.6187 17.2023 16.7023 17.2369 16.7639 17.2986L18.5 19.0352L20.2366 17.2983C20.2982 17.2367 20.3818 17.202 20.469 17.202C20.5562 17.202 20.6398 17.2367 20.7014 17.2983C20.7631 17.3599 20.7977 17.4435 20.7977 17.5307C20.7977 17.6179 20.7631 17.7015 20.7014 17.7631L18.9648 19.5L20.7009 21.2366Z"
          fill="white"
        />
      </svg>
    </>
  );
};

export default CancelCalenarIcon;
