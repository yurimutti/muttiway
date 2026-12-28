import type * as React from "react";

export type AcmeMarkProps = React.SVGProps<SVGSVGElement> & {
  size?: "default" | "micro";
};

export function AcmeMark({ size = "default", ...props }: AcmeMarkProps) {
  return (
    <svg
      viewBox={size === "micro" ? "5 8 30 30" : "0 0 45 45"}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect x="8" y="11" width="24" height="24" rx="6" className="fill-foreground" />
      {size === "default" && (
        <circle cx="36" cy="9.5" r="2.5" className="fill-guidance" />
      )}
    </svg>
  );
}
