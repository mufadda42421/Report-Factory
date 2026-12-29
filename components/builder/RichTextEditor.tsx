"use client";

import { useEffect, useRef, useState } from "react";
import { Bold, Italic, List, ListOrdered, Underline, ImagePlus, Table2, Code2, Heading2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { uid } from "@/lib/templates";

type Props = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  className?: string;
};

export function readImageFile(file: File, maxWidth = 1400): Promise<{ src: string; w: number; h: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not open the image."));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.naturalWidth);
        const w = Math.round(img.naturalWidth * scale);
        const h = Math.round(img.naturalHeight * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({ src: String(reader.result), w, h });
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve({ src: canvas.toDataURL("image/jpeg", 0.86), w, h });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function ToolbarButton({
  onMouseDown,
  title,
  children,
}: {
  onMouseDown: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onMouseDown={(e) => {
        e.preventDefault();
        onMouseDown();
      }}
      className="rounded p-1.5 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
    >
      {children}
    </button>
  );
}

export function RichTextEditor({ value, onChange, placeholder, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const savedRange = useRef<Range | null>(null);
  const [showImage, setShowImage] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [figureCaption, setFigureCaption] = useState("");
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) {
      ref.current.innerHTML = value;
    }
    // Only re-sync when the stored value really changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const emit = () => {
    if (ref.current) onChange(ref.current.innerHTML);
  };

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && ref.current?.contains(sel.anchorNode)) {
      savedRange.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    ref.current?.focus();
    const sel = window.getSelection();
    if (sel && savedRange.current) {
      sel.removeAllRanges();
      sel.addRange(savedRange.current);
    }
  };

  const exec = (command: string, arg?: string) => {
    restoreSelection();
    document.execCommand(command, false, arg);
    emit();
    saveSelection();
  };

  const insertHtml = (html: string) => {
    restoreSelection();
    document.execCommand("insertHTML", false, html);
    emit();
  };

  const handleImage = async (file: File | undefined) => {
    if (!file) return;
    try {
      const { src, w, h } = await readImageFile(file);
      const scale = Math.min(1, 520 / w);
      const width = Math.round(w * scale);
      const height = Math.round(h * scale);
      const caption = figureCaption.trim() || "Figure caption";
      const safe = caption.replace(/"/g, "&quot;");
      insertHtml(
        `<div class="rf-figure" data-figure-id="${uid()}" contenteditable="false">` +
          `<img src="${src}" width="${width}" height="${height}" alt="${safe}" />` +
          `<p class="rf-caption" data-kind="figure" data-text="${safe}">${caption}</p>` +
          `</div><p><br></p>`,
      );
      setFigureCaption("");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Image could not be added.");
    }
  };

  const insertTable = () => {
    const rows = Math.max(1, Math.min(12, tableRows));
    const cols = Math.max(1, Math.min(8, tableCols));
    let html = "<table><tbody>";
    for (let r = 0; r < rows; r += 1) {
      html += "<tr>";
      for (let c = 0; c < cols; c += 1) {
        html += r === 0 ? `<th>Heading ${c + 1}</th>` : "<td>Cell</td>";
      }
      html += "</tr>";
    }
    html += "</tbody></table>";
    insertHtml(
      `<div class="rf-table" data-table-id="${uid()}" contenteditable="false">${html}` +
        `<p class="rf-caption" data-kind="table" data-text="Table caption">Table caption</p></div><p><br></p>`,
    );
  };

  return (
    <div className={cn("overflow-hidden rounded-lg border border-slate-200 bg-white", className)}>
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 px-2 py-1">
        <ToolbarButton title="Bold" onMouseDown={() => exec("bold")}>
          <Bold className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton title="Italic" onMouseDown={() => exec("italic")}>
          <Italic className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton title="Underline" onMouseDown={() => exec("underline")}>
          <Underline className="h-4 w-4" />
        </ToolbarButton>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <ToolbarButton title="Heading" onMouseDown={() => exec("formatBlock", "h2")}>
          <Heading2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton title="Normal paragraph" onMouseDown={() => exec("formatBlock", "p")}>
          <span className="text-xs font-semibold">P</span>
        </ToolbarButton>
        <ToolbarButton title="Bullet list" onMouseDown={() => exec("insertUnorderedList")}>
          <List className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton title="Numbered list" onMouseDown={() => exec("insertOrderedList")}>
          <ListOrdered className="h-4 w-4" />
        </ToolbarButton>
        <span className="mx-1 h-5 w-px bg-slate-200" />
        <ToolbarButton
          title="Code block"
          onMouseDown={() => insertHtml("<pre>// your code here</pre><p><br></p>")}
        >
          <Code2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Add table"
          onMouseDown={() => {
            saveSelection();
            setShowTable((v) => !v);
            setShowImage(false);
          }}
        >
          <Table2 className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          title="Add image"
          onMouseDown={() => {
            saveSelection();
            setShowImage((v) => !v);
            setShowTable(false);
          }}
        >
          <ImagePlus className="h-4 w-4" />
        </ToolbarButton>
      </div>

      {showImage ? (
        <div className="space-y-2 border-b border-slate-200 bg-white px-3 py-2">
          <label className="text-xs font-medium text-slate-600" htmlFor="rf-figure-caption">
            Figure caption
          </label>
          <input
            id="rf-figure-caption"
            value={figureCaption}
            onChange={(e) => setFigureCaption(e.target.value)}
            placeholder="e.g. System architecture"
            className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white"
            >
              Choose image
            </button>
            <span className="text-xs text-slate-500">PNG or JPG. The figure number is added for you.</span>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              void handleImage(e.target.files?.[0]);
              e.target.value = "";
              setShowImage(false);
            }}
          />
        </div>
      ) : null}

      {showTable ? (
        <div className="flex flex-wrap items-end gap-2 border-b border-slate-200 bg-white px-3 py-2">
          <div>
            <label className="block text-xs text-slate-600" htmlFor="rf-table-rows">
              Rows
            </label>
            <input
              id="rf-table-rows"
              type="number"
              min={1}
              max={12}
              value={tableRows}
              onChange={(e) => setTableRows(Number(e.target.value))}
              className="w-16 rounded-md border border-slate-300 px-2 py-1 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-600" htmlFor="rf-table-cols">
              Columns
            </label>
            <input
              id="rf-table-cols"
              type="number"
              min={1}
              max={8}
              value={tableCols}
              onChange={(e) => setTableCols(Number(e.target.value))}
              className="w-16 rounded-md border border-slate-300 px-2 py-1 text-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              insertTable();
              setShowTable(false);
            }}
            className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white"
          >
            Insert table
          </button>
          <span className="text-xs text-slate-500">Click the caption to edit it.</span>
        </div>
      ) : null}

      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        onInput={emit}
        onBlur={emit}
        onKeyUp={saveSelection}
        onMouseUp={saveSelection}
        data-placeholder={placeholder ?? "Write here. Use the toolbar for headings, lists, tables and images."}
        className="rf-editor min-h-[220px] max-w-none px-4 py-3 text-sm leading-relaxed text-slate-800 outline-none [&_h2]:mb-1 [&_h2]:mt-4 [&_h2]:text-base [&_h2]:font-semibold [&_img]:max-w-full [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded [&_pre]:bg-slate-100 [&_pre]:p-2 [&_pre]:font-mono [&_pre]:text-xs [&_table]:my-2 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-slate-300 [&_td]:p-1 [&_th]:border [&_th]:border-slate-300 [&_th]:bg-slate-50 [&_th]:p-1 [&_th]:text-left [&_ul]:list-disc [&_ul]:pl-5"
      />
    </div>
  );
}
