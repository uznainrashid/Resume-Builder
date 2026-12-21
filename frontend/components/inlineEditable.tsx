"use client";

export default function InlineEditable({
  value = "",
  onChange,
  placeholder = "",
  as: Tag = "span",
  multiline = false,
  className = "",
  style,
}) {
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      style={style}
      onInput={(e) => {
        const next = multiline
          ? e.currentTarget.innerText
          : e.currentTarget.textContent || "";
        onChange?.(next);
      }}
      onKeyDown={(e) => {
        if (!multiline && e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        }
      }}
      className={[
        "outline-none rounded px-0.5 -mx-0.5 transition",
        "hover:bg-amber-50/80 focus:bg-amber-50 focus:ring-1 focus:ring-slate-300",
        "empty:before:content-[attr(data-placeholder)] empty:before:text-slate-400",
        className,
      ].join(" ")}
    >
      {value}
    </Tag>
  );
}