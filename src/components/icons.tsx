import type { SVGProps } from "react";

export function YoutubeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M2.5 17a2.4 2.4 0 0 1 0-10l7.5-4a2.4 2.4 0 0 1 3 0l7.5 4a2.4 2.4 0 0 1 0 10l-7.5 4a2.4 2.4 0 0 1-3 0Z" />
      <path d="m10 15 5-3-5-3Z" />
    </svg>
  );
}
