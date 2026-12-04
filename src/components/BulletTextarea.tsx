import React, { useRef } from "react";
import { List } from "lucide-react";

const BULLET = "• ";

interface Props {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  /** Show the bullet toggle (default true). Turn off for a plain multi-line field. */
  bullets?: boolean;
}

/**
 * Plain textarea with a bullet toggle. Type normal text, or click "Bullets" (or start a line with "• ")
 * to write a list; Enter continues the bullet and Enter on an empty bullet ends the list.
 * The value stays plain text, with "• " at the start of each bullet line.
 */
const BulletTextarea: React.FC<Props> = ({ label, value, onChange, placeholder, rows = 4, bullets = true }) => {
  const ref = useRef<HTMLTextAreaElement>(null);

  const setValue = (next: string, caret: number) => {
    onChange(next);
    requestAnimationFrame(() => {
      ref.current?.focus();
      ref.current?.setSelectionRange(caret, caret);
    });
  };

  // Toggle bullets on every line touched by the selection
  const toggleBullets = () => {
    const el = ref.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const nl = value.indexOf("\n", end);
    const lineEnd = nl === -1 ? value.length : nl;
    const lines = value.slice(lineStart, lineEnd).split("\n");
    const allBulleted = lines.every((l) => l.startsWith(BULLET));
    const next = lines.map((l) => (allBulleted ? l.slice(BULLET.length) : l.startsWith(BULLET) ? l : BULLET + l)).join("\n");
    const out = value.slice(0, lineStart) + next + value.slice(lineEnd);
    setValue(out, lineStart + next.length);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || e.shiftKey) return;
    const el = e.currentTarget;
    const pos = el.selectionStart;
    const lineStart = value.lastIndexOf("\n", pos - 1) + 1;
    const line = value.slice(lineStart, pos);
    if (!line.startsWith(BULLET)) return;
    e.preventDefault();
    if (line === BULLET) {
      // empty bullet -> end the list
      setValue(value.slice(0, lineStart) + value.slice(pos), lineStart);
    } else {
      setValue(value.slice(0, pos) + "\n" + BULLET + value.slice(el.selectionEnd), pos + 1 + BULLET.length);
    }
  };

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <label className="text-sm font-medium text-[#1A1A18]">{label}</label>
        {bullets && (
          <button
            type="button"
            onClick={toggleBullets}
            title="Toggle bullet points"
            style={{ color: "#1A1A18", backgroundColor: "#FFFFFF" }}
            className="inline-flex items-center gap-1 rounded-md border border-[rgba(26,26,24,.15)] px-2 py-0.5 text-xs font-medium hover:border-[#1A1A18]"
          >
            <List className="h-3.5 w-3.5" /> Bullets
          </button>
        )}
      </div>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        rows={rows}
        className="block w-full resize-y rounded-xl border border-[rgba(26,26,24,.15)] bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 hover:border-[rgba(26,26,24,.4)] focus:border-[#1A1A18] focus:outline-none focus:ring-0"
      />
    </div>
  );
};

export default BulletTextarea;
