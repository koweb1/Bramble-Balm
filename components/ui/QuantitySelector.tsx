"use client";

import { FiMinus, FiPlus } from "react-icons/fi";

type Props = {
  value: number;
  onChange: (value: number) => void;
  max: number;
  label: string;
  min?: number;
};

export default function QuantitySelector({
  value,
  onChange,
  max,
  label,
  min = 1,
}: Props) {
  return (
    <div
      role="group"
      aria-label={`Quantity of ${label}`}
      className="inline-flex items-center rounded-full border border-noir/30"
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label={`Decrease quantity of ${label}`}
        className="flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-500 ease-luxe hover:bg-noir/10 disabled:opacity-40"
      >
        <FiMinus aria-hidden="true" />
      </button>
      <span
        className="min-w-8 text-center text-sm tabular-nums"
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`Increase quantity of ${label}`}
        className="flex h-11 w-11 items-center justify-center rounded-full transition-colors duration-500 ease-luxe hover:bg-noir/10 disabled:opacity-40"
      >
        <FiPlus aria-hidden="true" />
      </button>
    </div>
  );
}
