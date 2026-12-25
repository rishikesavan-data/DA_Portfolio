import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { Switch } from "./ui/switch";
import {
  applyTheme,
  isDaytime,
  type ThemeMode,
} from "@/lib/theme-utils";
import { runInkThemeTransition } from "@/lib/ink-transition";

let darkFontsWarmed = false;

const ThemeToggle = () => {
  const [mode, setMode] = useState<ThemeMode>("auto");
  const [isDark, setIsDark] = useState(false);
  const targetIsDarkRef = useRef(false);
  const buttonRef = useRef<HTMLDivElement | null>(null);

  const getOrigin = (e?: React.MouseEvent) => {
    if (e && (e.clientX !== 0 || e.clientY !== 0)) {
      return { x: e.clientX, y: e.clientY };
    }
    const rect = buttonRef.current?.getBoundingClientRect();
    if (rect) {
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    }
    return { x: window.innerWidth - 48, y: 32 };
  };

  const updateFromAuto = useCallback((silent = false) => {
    const day = isDaytime();
    const shouldBeDark = !day;
    targetIsDarkRef.current = shouldBeDark;
    
    setIsDark((prev) => {
      if (prev !== shouldBeDark) {
        applyTheme(shouldBeDark);
        // Sync other toggles if this update happened automatically
        if (!silent) {
          window.dispatchEvent(
            new CustomEvent("sync-theme-toggle", {
              detail: { newMode: "auto", newIsDark: shouldBeDark },
            })
          );
        }
        return shouldBeDark;
      }
      return prev;
    });
  }, []);

  useEffect(() => {
    // Listen for sync events from other toggle instances
    const handleSync = (e: Event) => {
      const customEvent = e as CustomEvent;
      const { newMode, newIsDark } = customEvent.detail;
      targetIsDarkRef.current = newIsDark;
      setMode(newMode);
      setIsDark(newIsDark);
    };
    window.addEventListener("sync-theme-toggle", handleSync);

    // Preload JetBrains Mono in the background so the first Light -> Dark switch
    // doesn't trigger a mid-transition font swap or reflow.
    if (!darkFontsWarmed && typeof document !== "undefined" && "fonts" in document) {
      darkFontsWarmed = true;
      ["400", "500", "600", "700"].forEach((w) => {
        document.fonts.load(`${w} 14px "JetBrains Mono"`).catch(() => {});
      });
    }

    // Initial check on mount
    updateFromAuto(true);

    return () => window.removeEventListener("sync-theme-toggle", handleSync);
  }, [updateFromAuto]);

  useEffect(() => {
    if (mode !== "auto") return;
    // Check every second to ensure real-time transition at threshold hour
    const id = setInterval(() => updateFromAuto(false), 1000);
    return () => clearInterval(id);
  }, [mode, updateFromAuto]);

  const handleToggle = (checked: boolean, e?: React.MouseEvent) => {
    const newMode = checked ? "dark" : "light";
    targetIsDarkRef.current = checked;
    const { x, y } = getOrigin(e);

    runInkThemeTransition({
      originX: x,
      originY: y,
      targetIsDark: checked,
      toggleEl: buttonRef.current,
      onApplyTheme: () => {
        targetIsDarkRef.current = checked;
        flushSync(() => {
          setIsDark(checked);
          setMode(newMode);
        });
        applyTheme(checked);
        // Sync other instances
        window.dispatchEvent(
          new CustomEvent("sync-theme-toggle", {
            detail: { newMode, newIsDark: checked },
          })
        );
      },
    });
  };

  const handleAuto = (e?: React.MouseEvent) => {
    const day = isDaytime();
    const shouldBeDark = !day;

    if (shouldBeDark === targetIsDarkRef.current) {
      setMode("auto");
      window.dispatchEvent(
        new CustomEvent("sync-theme-toggle", {
          detail: { newMode: "auto", newIsDark: shouldBeDark },
        })
      );
      return;
    }

    targetIsDarkRef.current = shouldBeDark;
    const { x, y } = getOrigin(e);
    runInkThemeTransition({
      originX: x,
      originY: y,
      targetIsDark: shouldBeDark,
      toggleEl: buttonRef.current,
      onApplyTheme: () => {
        targetIsDarkRef.current = shouldBeDark;
        flushSync(() => {
          setMode("auto");
          setIsDark(shouldBeDark);
        });
        applyTheme(shouldBeDark);
        // Update other instances to auto mode
        window.dispatchEvent(
          new CustomEvent("sync-theme-toggle", {
            detail: { newMode: "auto", newIsDark: shouldBeDark },
          })
        );
      },
    });
  };

  return (
    <div className="inline-flex items-center gap-2">
      <div
        ref={buttonRef}
        role="button"
        tabIndex={0}
        className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 glass-panel hover-lift glow-border cursor-pointer"
        onClick={(e) => handleToggle(!targetIsDarkRef.current, e)}
        onKeyDown={(e) => {
          if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            handleToggle(!targetIsDarkRef.current);
          }
        }}
        aria-label="Toggle dark mode"
      >
        <div className="hidden text-xs font-medium text-muted-foreground md:inline">
          {mode === "auto" ? "Auto" : isDark ? "Dark" : "Light"}
        </div>
        <div className="flex items-center gap-2">
          <Sun
            size={16}
            className={`text-yellow-400 ${isDark ? "opacity-0" : "opacity-100"}`}
          />
          <Moon
            size={16}
            className={`text-blue-300 dark:text-[#CDCDCD] ${isDark ? "opacity-100" : "opacity-0"}`}
          />
          <Switch
            checked={isDark}
            onClick={(e) => {
              e.stopPropagation();
              handleToggle(!targetIsDarkRef.current, e);
            }}
            className="dark:data-[state=checked]:bg-[#232323] dark:data-[state=checked]:border-[#636363]/60 dark:[&>span]:bg-[#CDCDCD]"
          />
        </div>
      </div>
      {mode !== "auto" && (
        <button
          type="button"
          onClick={handleAuto}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors underline underline-offset-2"
        >
          Auto
        </button>
      )}
    </div>
  );
};

export default ThemeToggle;
