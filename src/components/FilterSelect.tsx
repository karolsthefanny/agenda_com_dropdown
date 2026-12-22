"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterSelectProps {
  label: string;
  /** Prefixo exibido no botão (ex: "Status") */
  prefix: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
}

/**
 * Select customizado (padrão listbox da WAI-ARIA) para substituir o <select>
 * nativo, que não permite estilizar a lista de opções.
 */
export function FilterSelect({
  label,
  prefix,
  value,
  options,
  onChange,
}: FilterSelectProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const selected = options[selectedIndex];

  // Fecha ao clicar fora
  useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: PointerEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  // Foca a lista ao abrir
  useEffect(() => {
    if (open) listRef.current?.focus();
  }, [open]);

  function openList() {
    setActiveIndex(selectedIndex);
    setOpen(true);
  }

  function choose(index: number) {
    onChange(options[index].value);
    setOpen(false);
    buttonRef.current?.focus();
  }

  function handleButtonKeyDown(e: React.KeyboardEvent) {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      openList();
    }
  }

  function handleListKeyDown(e: React.KeyboardEvent) {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((i) => Math.min(options.length - 1, i + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((i) => Math.max(0, i - 1));
        break;
      case "Home":
        e.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        e.preventDefault();
        setActiveIndex(options.length - 1);
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(activeIndex);
        break;
      case "Escape":
        e.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
        break;
      case "Tab":
        setOpen(false);
        break;
    }
  }

  const isFiltered = value !== options[0]?.value;

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`${label}: ${selected?.label}`}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleButtonKeyDown}
        className={`w-full sm:w-auto inline-flex items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2 text-sm transition-colors cursor-pointer hover:bg-zinc-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900/10 ${
          open ? "border-zinc-400" : "border-zinc-200"
        }`}
      >
        <span className="whitespace-nowrap">
          <span className="text-zinc-500">{prefix}:</span>{" "}
          <span
            className={isFiltered ? "font-medium text-zinc-900" : "text-zinc-700"}
          >
            {selectedIndex === 0 ? "Todos" : selected?.label}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-zinc-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-label={label}
          aria-activedescendant={`${listId}-${activeIndex}`}
          onKeyDown={handleListKeyDown}
          className="absolute right-0 z-20 mt-1.5 min-w-full w-max rounded-xl border border-zinc-200 bg-white p-1 shadow-lg shadow-zinc-900/5 focus:outline-none"
        >
          {options.map((option, index) => {
            const isSelected = index === selectedIndex;
            const isActive = index === activeIndex;
            return (
              <li
                key={option.value}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => choose(index)}
                className={`flex items-center justify-between gap-6 rounded-lg px-2.5 py-2 text-sm cursor-pointer select-none ${
                  isActive ? "bg-zinc-100" : ""
                } ${isSelected ? "font-medium text-zinc-900" : "text-zinc-700"}`}
              >
                {option.label}
                <Check
                  className={`w-4 h-4 text-orange-500 ${
                    isSelected ? "opacity-100" : "opacity-0"
                  }`}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
