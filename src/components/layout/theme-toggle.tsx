"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";

import { Button } from "@/components/ui/button";

const loadMenu = () => import("./theme-menu");

const ThemeMenu = dynamic(() => loadMenu().then((mod) => mod.ThemeMenu), {
  ssr: false,
  loading: () => <TriggerButton />,
});

function TriggerButton(props: React.ComponentProps<typeof Button>) {
  return (
    <Button
      variant="ghost"
      size="icon-lg"
      aria-label="Change colour theme"
      aria-haspopup="menu"
      aria-expanded={false}
      {...props}
    >
      <SunIcon aria-hidden="true" className="dark:hidden" />
      <MoonIcon aria-hidden="true" className="hidden dark:block" />
    </Button>
  );
}

/**
 * A plain button until first use; the Radix menu (and its positioning code) is fetched on
 * hover or focus and swapped in, open, on the first click.
 */
export function ThemeToggle() {
  const [loaded, setLoaded] = useState(false);
  if (loaded) return <ThemeMenu />;
  return (
    <TriggerButton
      onPointerEnter={loadMenu}
      onFocus={loadMenu}
      onClick={() => setLoaded(true)}
    />
  );
}
