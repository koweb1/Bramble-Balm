import type { ReactNode } from "react";

export const inputClass =
  "mt-2 h-12 w-full rounded-lg border border-noir/30 bg-transparent px-4 text-base";

type Props = {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
};

export default function FormField({ id, label, error, children }: Props) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-wine">
          {error}
        </p>
      )}
    </div>
  );
}
