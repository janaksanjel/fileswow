"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

export interface JoEditorProps {
  editorRef: RefObject<HTMLDivElement | null>;
  height?: string;
  defaultFont?: string;
  stickyToolbar?: boolean;
  autoSave?: boolean;
  placeholder?: string;
  hasContent?: boolean;
  onChange?: () => void;
  attachments?: ReactNode;
}

const DRAFT_KEY = "fileswow-joeditor-draft";

export function JoEditor({
  editorRef,
  height = "380px",
  defaultFont = "Arial",
  stickyToolbar = false,
  autoSave = false,
  placeholder = "Start typing or paste formatted text, code, links, or Ctrl+V files…",
  hasContent = false,
  onChange,
  attachments,
}: JoEditorProps) {
  const [fullScreen, setFullScreen] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [selectedImg, setSelectedImg] = useState<HTMLImageElement | null>(null);
  const [imgBox, setImgBox] = useState<{ top: number; left: number; width: number; height: number } | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);

  const syncImgBox = useCallback(() => {
    if (!selectedImg || !canvasWrapRef.current) {
      setImgBox(null);
      return;
    }
    const wrapRect = canvasWrapRef.current.getBoundingClientRect();
    const imgRect = selectedImg.getBoundingClientRect();
    setImgBox({
      top: imgRect.top - wrapRect.top,
      left: imgRect.left - wrapRect.left,
      width: Math.round(imgRect.width),
      height: Math.round(imgRect.height),
    });
  }, [selectedImg]);

  useEffect(() => {
    syncImgBox();
    if (!selectedImg) return;
    window.addEventListener("resize", syncImgBox);
    const el = editorRef.current;
    el?.addEventListener("scroll", syncImgBox);
    return () => {
      window.removeEventListener("resize", syncImgBox);
      el?.removeEventListener("scroll", syncImgBox);
    };
  }, [selectedImg, syncImgBox, editorRef]);

  const updateCounts = useCallback(() => {
    const text = editorRef.current?.innerText ?? "";
    const trimmed = text.trim();
    setWordCount(trimmed ? trimmed.split(/\s+/).length : 0);
    setCharCount(text.replace(/\r?\n/g, "").length);
  }, [editorRef]);

  useEffect(() => {
    if (!autoSave) return;
    try {
      const saved = window.localStorage.getItem(DRAFT_KEY);
      if (saved && editorRef.current && !editorRef.current.innerHTML.trim()) {
        editorRef.current.innerHTML = saved;
        updateCounts();
        onChange?.();
      }
    } catch {
      // Ignore storage errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoSave]);

  const handleInput = useCallback(() => {
    updateCounts();
    if (autoSave) {
      try {
        window.localStorage.setItem(DRAFT_KEY, editorRef.current?.innerHTML ?? "");
      } catch {
        // Ignore storage errors
      }
    }
    onChange?.();
  }, [autoSave, editorRef, onChange, updateCounts]);

  const exec = useCallback(
    (command: string, value?: string) => {
      editorRef.current?.focus();
      document.execCommand(command, false, value);
      handleInput();
    },
    [editorRef, handleInput]
  );

  useEffect(() => {
    if (!fullScreen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [fullScreen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedImg) {
          selectedImg.style.outline = "";
          setSelectedImg(null);
        } else if (fullScreen) {
          setFullScreen(false);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [fullScreen, selectedImg]);

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" && (target as HTMLInputElement).type === "checkbox") {
        const cb = target as HTMLInputElement;
        if (cb.checked) {
          cb.setAttribute("checked", "");
          const row = cb.closest("[data-todo]");
          const label = row?.querySelector("span");
          if (label) {
            (label as HTMLElement).style.textDecoration = "line-through";
            (label as HTMLElement).style.opacity = "0.55";
          }
        } else {
          cb.removeAttribute("checked");
          const row = cb.closest("[data-todo]");
          const label = row?.querySelector("span");
          if (label) {
            (label as HTMLElement).style.textDecoration = "";
            (label as HTMLElement).style.opacity = "";
          }
        }
        handleInput();
        return;
      }
      if (target.tagName === "IMG") {
        const img = target as HTMLImageElement;
        if (selectedImg && selectedImg !== img) {
          selectedImg.style.outline = "";
        }
        setSelectedImg(img);
      } else if (selectedImg) {
        selectedImg.style.outline = "";
        setSelectedImg(null);
        setImgBox(null);
      }
    },
    [selectedImg, handleInput]
  );

  const startImgResize = useCallback(
    (e: React.MouseEvent | React.TouchEvent, corner: "nw" | "ne" | "sw" | "se") => {
      e.preventDefault();
      e.stopPropagation();
      if (!selectedImg) return;
      const startX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const startWidth = selectedImg.getBoundingClientRect().width;
      const dirX = corner === "nw" || corner === "sw" ? -1 : 1;

      const onMove = (ev: MouseEvent | TouchEvent) => {
        const clientX = "touches" in ev ? ev.touches[0].clientX : ev.clientX;
        const nextW = Math.max(60, Math.round(startWidth + (clientX - startX) * dirX));
        selectedImg.style.width = `${nextW}px`;
        selectedImg.style.maxWidth = "100%";
        selectedImg.style.height = "auto";
        syncImgBox();
      };

      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
        window.removeEventListener("touchmove", onMove);
        window.removeEventListener("touchend", onUp);
        syncImgBox();
        handleInput();
      };

      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
      window.addEventListener("touchmove", onMove, { passive: false });
      window.addEventListener("touchend", onUp);
    },
    [selectedImg, syncImgBox, handleInput]
  );

  const resizeSelectedImg = useCallback(
    (width: string) => {
      if (!selectedImg) return;
      selectedImg.style.width = width;
      selectedImg.style.height = "auto";
      requestAnimationFrame(syncImgBox);
      handleInput();
    },
    [selectedImg, handleInput, syncImgBox]
  );

  const alignSelectedImg = useCallback(
    (align: "left" | "center" | "right") => {
      if (!selectedImg) return;
      selectedImg.style.display = "block";
      selectedImg.style.marginLeft = align === "left" ? "0" : "auto";
      selectedImg.style.marginRight = align === "right" ? "0" : "auto";
      requestAnimationFrame(syncImgBox);
      handleInput();
    },
    [selectedImg, handleInput, syncImgBox]
  );

  const removeSelectedImg = useCallback(() => {
    if (!selectedImg) return;
    selectedImg.remove();
    setSelectedImg(null);
    handleInput();
  }, [selectedImg, handleInput]);

  const btn =
    "min-w-7 h-7 px-1.5 rounded-lg flex items-center justify-center text-[12px] font-medium text-text-secondary hover:text-text-primary hover:bg-bg-surface transition-colors cursor-pointer shrink-0";

  return (
    <div
      className={
        fullScreen
          ? "fixed inset-0 w-screen h-[100dvh] z-[9999] flex flex-col bg-bg-surface overflow-hidden"
          : "rounded-[20px] border border-border-base focus-within:border-accent focus-within:ring-4 focus-within:ring-accent-subtle bg-bg-surface overflow-hidden transition-all shadow-[var(--elevation-sm)]"
      }
    >
      {/* Toolbar — wraps cleanly so zero buttons are ever clipped */}
      <div
        className={`flex flex-wrap items-center gap-1 px-3 py-2 border-b border-border-base bg-bg-base/80 ${
          stickyToolbar ? "sticky top-0 z-10 backdrop-blur-md" : ""
        }`}
      >
        <button type="button" onClick={() => exec("undo")} title="Undo (Ctrl+Z)" aria-label="Undo" className={btn}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7v6h6" /><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" /></svg>
        </button>
        <button type="button" onClick={() => exec("redo")} title="Redo (Ctrl+Y)" aria-label="Redo" className={btn}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 7v6h-6" /><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" /></svg>
        </button>

        <span className="w-px h-4 bg-border-base mx-1 shrink-0" aria-hidden="true" />

        <select
          aria-label="Font family"
          defaultValue={defaultFont}
          onChange={(e) => exec("fontName", e.target.value)}
          className="h-7 px-1.5 rounded-lg bg-bg-surface border border-border-base text-[11.5px] text-text-primary outline-none cursor-pointer shrink-0"
        >
          <option value="Arial">Arial</option>
          <option value="Georgia">Georgia</option>
          <option value="Times New Roman">Times</option>
          <option value="Verdana">Verdana</option>
          <option value="Courier New">Mono</option>
        </select>

        <select
          aria-label="Font size"
          defaultValue="3"
          onChange={(e) => exec("fontSize", e.target.value)}
          className="h-7 px-1.5 rounded-lg bg-bg-surface border border-border-base text-[11.5px] text-text-primary outline-none cursor-pointer shrink-0"
        >
          <option value="2">13px</option>
          <option value="3">15px</option>
          <option value="4">18px</option>
          <option value="5">22px</option>
          <option value="6">28px</option>
        </select>

        <span className="w-px h-4 bg-border-base mx-1 shrink-0" aria-hidden="true" />

        <button type="button" onClick={() => exec("formatBlock", "<p>")} title="Paragraph" className={btn}>P</button>
        <button type="button" onClick={() => exec("formatBlock", "<h1>")} title="Heading 1" className={`${btn} font-bold`}>H1</button>
        <button type="button" onClick={() => exec("formatBlock", "<h2>")} title="Heading 2" className={`${btn} font-semibold`}>H2</button>
        <button type="button" onClick={() => exec("formatBlock", "<h3>")} title="Heading 3" className={`${btn} font-semibold`}>H3</button>

        <span className="w-px h-4 bg-border-base mx-1 shrink-0" aria-hidden="true" />

        <button type="button" onClick={() => exec("bold")} title="Bold (Ctrl+B)" className={`${btn} font-bold`}>B</button>
        <button type="button" onClick={() => exec("italic")} title="Italic (Ctrl+I)" className={`${btn} italic font-semibold`}>I</button>
        <button type="button" onClick={() => exec("underline")} title="Underline (Ctrl+U)" className={`${btn} underline font-semibold`}>U</button>
        <button type="button" onClick={() => exec("strikeThrough")} title="Strikethrough" className={`${btn} line-through font-semibold`}>S</button>

        <span className="w-px h-4 bg-border-base mx-1 shrink-0" aria-hidden="true" />

        <label title="Text color" className="h-7 px-1.5 rounded-lg flex items-center gap-1 text-[11.5px] font-bold text-text-secondary hover:text-text-primary hover:bg-bg-surface cursor-pointer shrink-0">
          <span className="underline decoration-accent decoration-2">A</span>
          <input type="color" defaultValue="#0071ec" aria-label="Text color" onChange={(e) => exec("foreColor", e.target.value)} className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer" />
        </label>
        <label title="Highlight color" className="h-7 px-1.5 rounded-lg flex items-center gap-1 text-[11.5px] font-semibold text-text-secondary hover:text-text-primary hover:bg-bg-surface cursor-pointer shrink-0">
          <span className="px-0.5 rounded bg-yellow-300/70 text-black text-[10px] font-bold">H</span>
          <input type="color" defaultValue="#fef08a" aria-label="Highlight color" onChange={(e) => exec("hiliteColor", e.target.value)} className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer" />
        </label>

        <span className="w-px h-4 bg-border-base mx-1 shrink-0" aria-hidden="true" />

        <button type="button" onClick={() => exec("justifyLeft")} title="Align left" aria-label="Align left" className={btn}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="15" y2="12" /><line x1="3" y1="18" x2="18" y2="18" /></svg>
        </button>
        <button type="button" onClick={() => exec("justifyCenter")} title="Align center" aria-label="Align center" className={btn}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6" /><line x1="6" y1="12" x2="18" y2="12" /><line x1="4" y1="18" x2="20" y2="18" /></svg>
        </button>
        <button type="button" onClick={() => exec("justifyRight")} title="Align right" aria-label="Align right" className={btn}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6" /><line x1="9" y1="12" x2="21" y2="12" /><line x1="6" y1="18" x2="21" y2="18" /></svg>
        </button>
        <button type="button" onClick={() => exec("justifyFull")} title="Justify" aria-label="Justify text" className={`${btn} px-2 whitespace-nowrap`}>
          Justify
        </button>

        <span className="w-px h-4 bg-border-base mx-1 shrink-0" aria-hidden="true" />

        <button type="button" onClick={() => exec("insertUnorderedList")} title="Bullet list" className={`${btn} px-2 whitespace-nowrap`}>• List</button>
        <button type="button" onClick={() => exec("insertOrderedList")} title="Numbered list" className={`${btn} px-2 whitespace-nowrap`}>1. List</button>
        <button
          type="button"
          onClick={() =>
            exec(
              "insertHTML",
              '<div data-todo="true" style="display:flex;align-items:center;gap:8px;margin:4px 0"><input type="checkbox" style="width:16px;height:16px;accent-color:#0071ec;cursor:pointer;flex-shrink:0" /><span>Task item</span></div><p></p>'
            )
          }
          title="Insert task / to-do checkbox"
          className={`${btn} px-2 whitespace-nowrap`}
        >
          ☑ Task
        </button>
        <button type="button" onClick={() => exec("formatBlock", "<blockquote>")} title="Quote" className={`${btn} px-2`}>Quote</button>
        <button type="button" onClick={() => exec("formatBlock", "<pre>")} title="Code block" className={`${btn} px-2 font-mono`}>{"</>"}</button>
        <button
          type="button"
          onClick={() => {
            const url = window.prompt("Enter URL (https://...)");
            if (url) exec("createLink", url);
          }}
          title="Insert link"
          className={`${btn} px-2`}
        >
          Link
        </button>
        <button type="button" onClick={() => exec("insertHorizontalRule")} title="Divider line" className={`${btn} px-2`}>HR</button>
        <button
          type="button"
          onClick={() =>
            exec(
              "insertHTML",
              '<table style="width:100%;border-collapse:collapse;margin:8px 0"><tbody><tr><td style="border:1px solid #94a3b8;padding:6px">Cell 1</td><td style="border:1px solid #94a3b8;padding:6px">Cell 2</td></tr><tr><td style="border:1px solid #94a3b8;padding:6px">Cell 3</td><td style="border:1px solid #94a3b8;padding:6px">Cell 4</td></tr></tbody></table><p></p>'
            )
          }
          title="Insert 2×2 table"
          className={`${btn} px-2`}
        >
          Table
        </button>

        <button type="button" onClick={() => exec("removeFormat")} title="Clear formatting" className="ml-auto h-7 px-2 rounded-lg text-[11.5px] font-medium text-text-tertiary hover:text-text-primary hover:bg-bg-surface cursor-pointer whitespace-nowrap shrink-0">
          Clear
        </button>
        <button
          type="button"
          onClick={() => setFullScreen((v) => !v)}
          title={fullScreen ? "Exit full screen (Esc)" : "Full screen editor"}
          className="h-7 px-2.5 rounded-lg text-[11.5px] font-semibold text-accent-ink hover:bg-accent-subtle cursor-pointer whitespace-nowrap shrink-0"
        >
          {fullScreen ? "Exit" : "Full Screen"}
        </button>
      </div>

      {/* Inline pasted/uploaded attachments inside the editor box */}
      {attachments && (
        <div className="px-3.5 py-2.5 border-b border-border-base bg-bg-base/40 shrink-0">
          {attachments}
        </div>
      )}

      {/* Image Resize & Alignment Bar (appears when an inline image is clicked) */}
      {selectedImg && (
        <div className="flex flex-wrap items-center gap-1.5 px-3 py-1.5 border-b border-accent/30 bg-accent-subtle/60 text-[12px] shrink-0">
          <span className="font-semibold text-accent-ink mr-1">Image:</span>
          {[
            { label: "25%", w: "25%" },
            { label: "50%", w: "50%" },
            { label: "75%", w: "75%" },
            { label: "100%", w: "100%" },
          ].map((opt) => (
            <button
              key={opt.w}
              type="button"
              onClick={() => resizeSelectedImg(opt.w)}
              className="h-6 px-2.5 rounded-full bg-bg-surface border border-border-base hover:border-accent text-text-primary font-medium cursor-pointer"
            >
              {opt.label}
            </button>
          ))}
          <span className="w-px h-4 bg-border-base mx-1" aria-hidden="true" />
          {(["left", "center", "right"] as const).map((al) => (
            <button
              key={al}
              type="button"
              onClick={() => alignSelectedImg(al)}
              className="h-6 px-2 rounded-full bg-bg-surface border border-border-base hover:border-accent text-text-primary font-medium capitalize cursor-pointer"
            >
              {al}
            </button>
          ))}
          <button
            type="button"
            onClick={removeSelectedImg}
            className="ml-auto h-6 px-2.5 rounded-full bg-[var(--danger)] text-white font-semibold cursor-pointer hover:opacity-90"
          >
            Delete
          </button>
        </div>
      )}

      {/* Editable canvas */}
      <div ref={canvasWrapRef} className={`relative ${fullScreen ? "flex-1 min-h-0 flex flex-col" : ""}`}>
        {!hasContent && (
          <div
            className={`pointer-events-none absolute top-4 ${
              fullScreen ? "left-6 right-6 max-w-4xl mx-auto" : "left-4 right-4"
            } text-[14.5px] text-text-tertiary`}
          >
            {placeholder}
          </div>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={() => {
            handleInput();
            syncImgBox();
          }}
          onClick={handleCanvasClick}
          style={{
            fontFamily: defaultFont,
            ...(fullScreen ? {} : { minHeight: height }),
          }}
          aria-label="Rich text editor"
          className={`rte-content text-[15px] text-text-primary leading-relaxed overflow-y-auto break-words outline-none ${
            fullScreen
              ? "flex-1 min-h-0 w-full max-w-4xl mx-auto px-6 py-5"
              : "p-4"
          }`}
        />

        {/* Microsoft Word–style drag-to-resize frame & corner handles */}
        {selectedImg && imgBox && (
          <div
            className="pointer-events-none absolute border-2 border-[#0071ec] z-20"
            style={{
              top: imgBox.top,
              left: imgBox.left,
              width: imgBox.width,
              height: imgBox.height,
            }}
          >
            {(["nw", "ne", "sw", "se"] as const).map((corner) => {
              const posClass =
                corner === "nw"
                  ? "-top-1.5 -left-1.5 cursor-nwse-resize"
                  : corner === "ne"
                    ? "-top-1.5 -right-1.5 cursor-nesw-resize"
                    : corner === "sw"
                      ? "-bottom-1.5 -left-1.5 cursor-nesw-resize"
                      : "-bottom-1.5 -right-1.5 cursor-nwse-resize";
              return (
                <button
                  key={corner}
                  type="button"
                  aria-label={`Resize image ${corner}`}
                  onMouseDown={(e) => startImgResize(e, corner)}
                  onTouchStart={(e) => startImgResize(e, corner)}
                  className={`pointer-events-auto absolute w-3.5 h-3.5 rounded-full bg-white border-2 border-[#0071ec] shadow-sm ${posClass}`}
                />
              );
            })}
            <span className="absolute bottom-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 text-white text-[10.5px] font-mono font-medium tabular-nums">
              {imgBox.width} × {imgBox.height} px
            </span>
          </div>
        )}
      </div>

      {/* Subtle status footer */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-border-base bg-bg-base/60 text-[11.5px] text-text-tertiary tabular-nums shrink-0">
        <span>{wordCount} {wordCount === 1 ? "word" : "words"} · {charCount} chars</span>
        <span>{autoSave ? "Auto-save on" : "JoEditor · Local & private"}</span>
      </div>
    </div>
  );
}
