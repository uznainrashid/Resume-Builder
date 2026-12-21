"use client";

import { useState } from "react";

export default function TagListSection({
  title,
  placeholder,
  items = [],
  onAdd,
  onRemove,
  emptyHint = "",
}) {
  const [value, setValue] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setValue("");
  };

  return (
    <div className="space-y-2">
      <h3 className="text-xs font-bold uppercase tracking-wide text-gray-700">
        {title}
      </h3>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="flex-1 rounded-lg border border-gray-300 px-3 py-1.5 text-sm min-w-0"
        />
        <button
          type="submit"
          className="rounded-lg bg-gray-900 text-white px-3 py-1.5 text-sm font-medium shrink-0 hover:bg-gray-800"
        >
          Add
        </button>
      </form>

      {items.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {items.map((item) => (
            <span
              key={item}
              className="inline-flex items-center gap-1.5 bg-gray-100 text-gray-800 text-xs px-2.5 py-1 rounded-full break-words max-w-full"
            >
              {item}
              <button
                type="button"
                onClick={() => onRemove(item)}
                className="text-gray-500 hover:text-red-600"
                aria-label={`Remove ${item}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      ) : (
        emptyHint && <p className="text-[11px] text-gray-400">{emptyHint}</p>
      )}
    </div>
  );
}