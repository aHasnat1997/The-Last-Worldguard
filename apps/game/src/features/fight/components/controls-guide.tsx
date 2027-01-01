import { KeyHint } from "@/components/ui/key-hint";
import { cn } from "@/lib/utils";

import { ATTACK_KEYS, MOVE_KEYS, type KeyAction } from "../data/instructions";

/**
 * Shows what each key does, or how to use the pad and buttons on a touch
 * screen.
 *
 * @returns The guide.
 */
export function ControlsGuide() {
  return (
    <>
      <div className="grid gap-x-10 gap-y-4 sm:grid-cols-[2fr_3fr] pointer-coarse:hidden">
        <KeyGroup title="Move" items={MOVE_KEYS} className="grid-cols-2" />
        {/* Three columns, so the keys lie as they do on the keyboard. */}
        <KeyGroup title="Attack" items={ATTACK_KEYS} className="grid-cols-3 max-sm:grid-cols-2" />
      </div>
      <div className="hidden font-medium pointer-coarse:block">
        <h2 className="mb-1 text-title font-extrabold uppercase">Controls</h2>
        <p>Slide your left thumb on the round pad to walk, jump and crouch.</p>
        <p>
          Attack with the buttons on the right. Punch+ and Kick+ are slower but hit harder.
        </p>
      </div>
    </>
  );
}

/**
 * Some keys under a small heading.
 *
 * @param props - The component's props.
 * @param props.title - What the keys are for.
 * @param props.items - The keys.
 * @param props.className - The columns.
 * @returns The group.
 */
function KeyGroup({
  title,
  items,
  className,
}: {
  title: string;
  items: readonly KeyAction[];
  className: string;
}) {
  return (
    <div>
      <h2 className="text-title font-extrabold uppercase">{title}</h2>
      <ul className={cn("mt-1 grid gap-x-4 gap-y-1.5", className)}>
        {items.map(({ keyName, action }) => (
          <li key={keyName}>
            <KeyHint keyName={keyName} className="text-caption">
              {action}
            </KeyHint>
          </li>
        ))}
      </ul>
    </div>
  );
}
