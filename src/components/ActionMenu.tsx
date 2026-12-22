"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MoreHorizontal } from "lucide-react";
import { ActionType, MenuActionState } from "@/types/appointment";

interface ActionMenuProps {
  patientName: string;
  actions: MenuActionState[];
  onSelect: (action: ActionType) => void;
}

interface MenuPosition {
  top: number;
  left: number;
}

export function ActionMenu({
  patientName,
  actions,
  onSelect,
}: ActionMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<MenuPosition>({ top: 0, left: 0 });
  const [focusRequest, setFocusRequest] = useState<"first" | "last" | null>(
    null
  );

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const triggerId = useId();
  const menuId = useId();

  const enabledIndices = actions
    .map((action, index) => (action.enabled ? index : -1))
    .filter((index) => index !== -1);

  function openMenu(focusTarget: "first" | "last" | null = "first") {
    setIsOpen(true);
    setFocusRequest(focusTarget);
  }

  function closeMenu(returnFocus: boolean) {
    setIsOpen(false);
    setFocusRequest(null);
    if (returnFocus) {
      requestAnimationFrame(() => {
        triggerRef.current?.focus();
      });
    }
  }

  // Calcula posição (abre para cima se não couber embaixo) e posiciona foco inicial
  useLayoutEffect(() => {
    if (!isOpen || !triggerRef.current || !menuRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const menuRect = menuRef.current.getBoundingClientRect();
    const gap = 6;
    const margin = 8;

    const spaceBelow = window.innerHeight - triggerRect.bottom;
    const openUpward =
      spaceBelow < menuRect.height + gap + margin &&
      triggerRect.top > menuRect.height + gap + margin;

    const top = openUpward
      ? triggerRect.top - menuRect.height - gap
      : triggerRect.bottom + gap;

    const idealLeft = triggerRect.right - menuRect.width;
    const left = Math.max(
      margin,
      Math.min(idealLeft, window.innerWidth - menuRect.width - margin)
    );

    setPosition((prev) =>
      prev.top === top && prev.left === left ? prev : { top, left }
    );

    if (focusRequest) {
      if (enabledIndices.length > 0) {
        const targetIdx =
          focusRequest === "last"
            ? enabledIndices[enabledIndices.length - 1]
            : enabledIndices[0];
        itemRefs.current[targetIdx]?.focus();
      } else {
        // Quando todas as ações estão desabilitadas (ex: Cancelada/Realizada),
        // foca o container do menu para que Esc continue funcionando
        menuRef.current.focus();
      }
      setFocusRequest(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, focusRequest]);

  // Fecha ao clicar fora ou ao rolar/redimensionar a janela
  useEffect(() => {
    if (!isOpen) return;

    function handleMouseDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        !menuRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        const isInteractiveTarget =
          target instanceof HTMLElement &&
          Boolean(
            target.closest("button, a, input, select, textarea, [tabindex]")
          );
        // Devolve o foco ao botão ⋯ se o clique foi em área vazia;
        // se clicou em outro botão/input, não rouba o foco dele
        closeMenu(!isInteractiveTarget);
      }
    }

    function handleScrollOrResize() {
      closeMenu(false);
    }

    document.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);

    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [isOpen]);

  function handleTriggerKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (isOpen) {
        closeMenu(true);
      } else {
        openMenu("first");
      }
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      openMenu("first");
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openMenu("last");
    } else if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      closeMenu(true);
    }
  }

  function handleMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
      return;
    }

    if (event.key === "Tab") {
      closeMenu(false);
      return;
    }

    if (enabledIndices.length === 0) return;

    const currentIndex = itemRefs.current.findIndex(
      (el) => el === document.activeElement
    );
    const currentEnabledPos = enabledIndices.indexOf(currentIndex);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const nextPos =
        currentEnabledPos === -1
          ? 0
          : (currentEnabledPos + 1) % enabledIndices.length;
      itemRefs.current[enabledIndices[nextPos]]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const prevPos =
        currentEnabledPos === -1
          ? enabledIndices.length - 1
          : (currentEnabledPos - 1 + enabledIndices.length) %
            enabledIndices.length;
      itemRefs.current[enabledIndices[prevPos]]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      itemRefs.current[enabledIndices[0]]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      itemRefs.current[enabledIndices[enabledIndices.length - 1]]?.focus();
    }
  }

  function handleItemSelect(action: MenuActionState) {
    if (!action.enabled) return;
    onSelect(action.type);
    closeMenu(true);
  }

  return (
    <>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        aria-label={`Ações para ${patientName}`}
        onClick={() => (isOpen ? closeMenu(true) : openMenu("first"))}
        onKeyDown={handleTriggerKeyDown}
        className={`p-1.5 rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 ${
          isOpen
            ? "bg-zinc-100 text-zinc-900"
            : "text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
        }`}
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="menu"
            aria-labelledby={triggerId}
            tabIndex={-1}
            onKeyDown={handleMenuKeyDown}
            style={{ top: position.top, left: position.left }}
            className="fixed z-50 w-52 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg focus:outline-none"
          >
            {actions.map((action, index) => (
              <div key={action.type}>
                {action.destructive && (
                  <div
                    role="separator"
                    className="my-1 border-t border-zinc-100"
                  />
                )}
                <button
                  ref={(el) => {
                    itemRefs.current[index] = el;
                  }}
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  aria-disabled={!action.enabled}
                  onClick={() => handleItemSelect(action)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleItemSelect(action);
                    }
                  }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors focus:outline-none ${
                    !action.enabled
                      ? "text-zinc-300 cursor-not-allowed"
                      : action.destructive
                      ? "text-rose-600 hover:bg-rose-50 focus:bg-rose-50 cursor-pointer"
                      : "text-zinc-800 hover:bg-zinc-100 focus:bg-zinc-100 cursor-pointer"
                  }`}
                >
                  {action.label}
                </button>
              </div>
            ))}
          </div>,
          document.body
        )}
    </>
  );
}
