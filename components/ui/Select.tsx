"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { FiCheck, FiChevronDown } from "react-icons/fi";

export type SelectOption = { value: string; label: string };

type Props = {
  id: string;
  /** Names the list for screen readers, and is the title of the sheet on phones. */
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  /** "field" matches a form input. "pill" is the rounded control used for sorting. */
  variant?: "field" | "pill";
  invalid?: boolean;
  describedBy?: string;
  disabled?: boolean;
  className?: string;
};

export default function Select({
  id,
  label,
  value,
  onChange,
  options,
  placeholder = "Choose",
  variant = "field",
  invalid = false,
  describedBy,
  disabled = false,
  className = "",
}: Props) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [sheet, setSheet] = useState(false);
  const [placement, setPlacement] = useState<"down" | "up">("down");
  const [maxHeight, setMaxHeight] = useState(288);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", timer: 0 });

  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : null;
  const isPill = variant === "pill";

  function openMenu() {
    if (disabled) return;

    // Phones get a bottom sheet. Larger screens get a popup under the button,
    // which flips upward when there is not enough room below.
    const isSheet = window.matchMedia("(max-width: 767px)").matches;
    const button = buttonRef.current;

    setSheet(isSheet);

    if (!isSheet && button) {
      const rect = button.getBoundingClientRect();
      const below = window.innerHeight - rect.bottom - 16;
      const above = rect.top - 16;
      const up = below < 260 && above > below;

      setPlacement(up ? "up" : "down");
      setMaxHeight(Math.min(288, Math.max(160, up ? above : below)));
    }

    setActive(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }

  function close(returnFocus = true) {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }

  function choose(index: number) {
    const option = options[index];

    if (option) onChange(option.value);
    close();
  }

  // Keep the highlighted option in view.
  useEffect(() => {
    if (!open) return;

    listRef.current
      ?.querySelector<HTMLElement>('[data-active="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  // Click outside to close. On phones the page behind the sheet is locked.
  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;

      if (
        wrapperRef.current?.contains(target) ||
        popupRef.current?.contains(target)
      ) {
        return;
      }

      setOpen(false);
    }

    const previousOverflow = document.body.style.overflow;

    if (sheet) document.body.style.overflow = "hidden";
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, sheet]);

  // A soft, eased entrance. Skipped for people who prefer reduced motion.
  useEffect(() => {
    if (!open) return;

    const element = popupRef.current;

    if (
      !element ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    element.animate(
      sheet
        ? [{ transform: "translateY(100%)" }, { transform: "translateY(0)" }]
        : [
            {
              opacity: 0,
              transform: `translateY(${placement === "down" ? "-6px" : "6px"})`,
            },
            { opacity: 1, transform: "translateY(0)" },
          ],
      { duration: sheet ? 320 : 180, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }, [open, sheet, placement]);

  useEffect(() => {
    const state = typed.current;
    return () => window.clearTimeout(state.timer);
  }, []);

  // Typing a few letters jumps to the matching option.
  function typeahead(character: string) {
    const state = typed.current;

    window.clearTimeout(state.timer);
    state.text += character.toLowerCase();
    state.timer = window.setTimeout(() => {
      state.text = "";
    }, 600);

    const start = state.text.length === 1 ? active + 1 : active;

    for (let step = 0; step < options.length; step += 1) {
      const index = (start + step) % options.length;

      if (options[index].label.toLowerCase().startsWith(state.text)) {
        setActive(index);
        return;
      }
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openMenu();
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActive((index) => Math.min(options.length - 1, index + 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActive((index) => Math.max(0, index - 1));
        break;
      case "PageDown":
        event.preventDefault();
        setActive((index) => Math.min(options.length - 1, index + 5));
        break;
      case "PageUp":
        event.preventDefault();
        setActive((index) => Math.max(0, index - 5));
        break;
      case "Home":
        event.preventDefault();
        setActive(0);
        break;
      case "End":
        event.preventDefault();
        setActive(options.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        choose(active);
        break;
      case "Escape":
        event.preventDefault();
        close();
        break;
      case "Tab":
        close(false);
        break;
      default:
        if (
          event.key.length === 1 &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey
        ) {
          typeahead(event.key);
        }
    }
  }

  const triggerClass = isPill
    ? "inline-flex h-11 items-center gap-3 rounded-full border bg-transparent px-5 text-sm"
    : "flex h-12 w-full items-center justify-between gap-3 rounded-lg border bg-transparent px-4 text-left text-base";

  const list = (
    <ul
      ref={listRef}
      id={listId}
      role="listbox"
      aria-label={label}
      className="overflow-y-auto py-1.5"
      style={{ maxHeight: sheet ? "55svh" : maxHeight }}
    >
      {options.map((option, index) => {
        const isSelected = index === selectedIndex;
        const isActive = index === active;

        return (
          <li
            key={option.value}
            id={`${listId}-${index}`}
            role="option"
            aria-selected={isSelected}
            data-active={isActive}
            // Keep the keyboard focus on the button while the pointer picks an option.
            onMouseDown={(event) => event.preventDefault()}
            onPointerEnter={() => setActive(index)}
            onClick={() => choose(index)}
            className={`flex cursor-pointer items-center justify-between gap-4 text-noir transition-colors duration-150 ${
              sheet
                ? "min-h-[3.25rem] px-6 text-lg"
                : "min-h-11 px-4 text-[15px]"
            } ${isActive ? "bg-noir/[0.06]" : ""} ${isSelected ? "font-medium text-wine" : ""}`}
          >
            <span>{option.label}</span>
            {isSelected && <FiCheck aria-hidden="true" className="shrink-0" />}
          </li>
        );
      })}
    </ul>
  );

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        disabled={disabled}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={handleKeyDown}
        className={`${triggerClass} transition-colors duration-300 disabled:opacity-50 ${
          invalid
            ? "border-wine"
            : open
              ? "border-noir"
              : "border-noir/30 hover:border-noir/60"
        }`}
      >
        <span className={`truncate ${selected ? "" : "text-noir/60"}`}>
          {selected ? selected.label : placeholder}
        </span>
        <FiChevronDown
          aria-hidden="true"
          className={`shrink-0 transition-transform duration-300 ease-luxe ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && !sheet && (
        <div
          ref={popupRef}
          className={`absolute z-50 overflow-hidden border border-noir/15 bg-ivory shadow-[0_18px_50px_-12px_rgba(28,11,25,0.35)] ${
            placement === "down" ? "top-full mt-2" : "bottom-full mb-2"
          } ${isPill ? "right-0 min-w-[14rem] rounded-2xl" : "left-0 right-0 rounded-xl"}`}
        >
          {list}
        </div>
      )}

      {open &&
        sheet &&
        createPortal(
          <div className="fixed inset-0 z-[80]">
            <div aria-hidden="true" className="absolute inset-0 bg-noir/60" />
            <div
              ref={popupRef}
              className="absolute inset-x-0 bottom-0 rounded-t-[1.75rem] bg-ivory pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-20px_60px_-20px_rgba(28,11,25,0.6)]"
            >
              <span
                aria-hidden="true"
                className="mx-auto mb-3 block h-1 w-10 rounded-full bg-noir/20"
              />
              <p className="px-6 pb-2 font-display text-xl">{label}</p>
              {list}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
