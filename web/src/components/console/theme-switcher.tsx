import { Contrast, Monitor, Moon, Sun } from "lucide-react";
import { Popover, RadioGroup } from "radix-ui";
import { Button } from "@/components/motion/button/base";
import type { useTheme } from "@/hooks/use-theme";
import { m2t } from "@/lib/language";

export function ThemeSwitcher({
  theme, setTheme, resolvedTheme, toggleDarkMode,
}: ReturnType<typeof useTheme>) {
  const dark = resolvedTheme === "dark";
  const toggleLabel = dark ? m2t("switchToLight") : m2t("switchToDark");
  const ToggleIcon = dark ? Sun : Moon;
  const modes = [
    { id: "light", label: m2t("themeLight"), icon: Sun },
    { id: "dark", label: m2t("themeDark"), icon: Moon },
    { id: "system", label: m2t("themeSystem"), icon: Monitor },
  ] as const;

  return (
    <div className="theme-switcher">
      <Button variant="ghost" size="icon" title={toggleLabel} aria-label={toggleLabel} onClick={toggleDarkMode}>
        <ToggleIcon size={17} aria-hidden="true" />
      </Button>
      <Popover.Root>
        <Popover.Trigger asChild>
          <Button variant="ghost" size="icon" title={m2t("appearance")} aria-label={m2t("appearance")}>
            <Contrast size={17} aria-hidden="true" />
          </Button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content className="theme-popover menu-surface" aria-label={m2t("appearance")} align="end" sideOffset={8} collisionPadding={10}>
            <RadioGroup.Root className="theme-modes" aria-label={m2t("displayMode")} value={theme} onValueChange={setTheme}>
              {modes.map(({ id, label, icon: Icon }) => (
                <RadioGroup.Item key={id} value={id}>
                  <Icon size={15} aria-hidden="true" />{label}
                </RadioGroup.Item>
              ))}
            </RadioGroup.Root>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
