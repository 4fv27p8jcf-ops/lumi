import { useRef, useState } from "react";
import { extractMedsFromImage, matchOneQuery } from "../lib/ocr.js";
import { cap, formatMatchedSalts } from "../lib/rules.js";
import { CameraIcon } from "./Icons.jsx";

function formatItemSalts(matched) {
  if (!matched) return "";
  const salts = matched.salts || [];
  if (salts.length > 0 && (!matched.strengths || matched.strengths.length === 0)) {
    return salts.map(cap).join(" + ");
  }
  return formatMatchedSalts(matched) || salts.map(cap).join(" + ");
}

export function ScanSheet({ open, onClose, onAddScannedItems }) {
  const [stage, setStage] = useState("pick"); // "pick" | "reading" | "review"
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState("Starting scanner...");
  const [previewUrl, setPreviewUrl] = useState("");
  const [rawText, setRawText] = useState("");
  const [showRaw, setShowRaw] = useState(false);
  const [items, setItems] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState("");
  const [recheckingId, setRecheckingId] = useState(null);

  const fileInputRef = useRef(null);
  const runSeqRef = useRef(0);

  if (!open) return null;

  function resetToPick() {
    runSeqRef.current += 1;
    setStage("pick");
    setProgress(0);
    setStatusLabel("Starting scanner...");
    setPreviewUrl("");
    setRawText("");
    setShowRaw(false);
    setItems([]);
    setErrorMsg("");
    setEditingId(null);
    setEditValue("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleClose() {
    runSeqRef.current += 1;
    resetToPick();
    onClose();
  }

  async function handleFileChange(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const mySeq = ++runSeqRef.current;
    setStage("reading");
    setProgress(0.08);
    setStatusLabel("Preparing photo...");
    setErrorMsg("");
    setItems([]);
    setRawText("");
    setShowRaw(false);

    try {
      const res = await extractMedsFromImage(file, (info) => {
        if (runSeqRef.current !== mySeq) return;
        if (info.progress != null) setProgress(info.progress);
        if (info.label) setStatusLabel(info.label);
      });
      if (runSeqRef.current !== mySeq) return;
      setPreviewUrl(res.previewUrl || "");
      setRawText(res.rawText || "");
      setItems(res.items || []);
      setStage("review");
    } catch {
      if (runSeqRef.current !== mySeq) return;
      setErrorMsg("Could not read this photo. Try a sharper, well-lit image or type the medicine name.");
      setStage("review");
    }
  }

  function toggleItem(id) {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, selected: !it.selected } : it))
    );
  }

  function startEdit(item) {
    setEditingId(item.id);
    setEditValue(item.query || "");
  }

  async function saveEdit(id) {
    const clean = editValue.trim();
    if (!clean) return;
    setRecheckingId(id);
    try {
      const matched = await matchOneQuery(clean);
      setItems((prev) =>
        prev.map((it) =>
          it.id === id
            ? { ...it, query: clean, matched, selected: true }
            : it
        )
      );
      setEditingId(null);
    } finally {
      setRecheckingId(null);
    }
  }

  const selectedItems = items.filter((it) => it.selected);
  const matchedCount = items.filter((it) => it.matched).length;

  function handleConfirmAdd() {
    if (selectedItems.length === 0) return;
    onAddScannedItems(selectedItems);
    handleClose();
  }

  return (
    <div
      className="sheet-backdrop no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scanSheetTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="sheet">
        <div className="sheet-handle" />

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={handleFileChange}
        />

        <div>
          <div id="scanSheetTitle" className="sheet-med-title">
            Scan strip or prescription
          </div>
          <div className="sm" style={{ marginTop: 3 }}>
            Read privately on this phone — nothing is uploaded for OCR. Works best on printed strips or typed text.
          </div>
        </div>

        {stage === "pick" && (
          <div className="chat-block" style={{ gap: 12 }}>
            <div className="scan-tips-box">
              <strong>For best results:</strong>
              <ul>
                <li>Hold flat in bright light without flash glare on foil.</li>
                <li>Handwritten prescriptions can be reviewed and fixed on the next step.</li>
              </ul>
            </div>

            <button
              type="button"
              className="btn-primary"
              onClick={() => fileInputRef.current?.click()}
            >
              <CameraIcon size={18} />
              <span>Take or choose photo</span>
            </button>

            <button type="button" className="btn-soft" onClick={handleClose}>
              Cancel
            </button>
          </div>
        )}

        {stage === "reading" && (
          <div className="chat-block" style={{ gap: 12 }}>
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Selected medicine photo preview"
                className="scan-preview-img"
              />
            )}
            <div className="pg-track" style={{ margin: 0 }}>
              <div
                className="pg-fill"
                style={{ width: `${Math.round(Math.max(8, progress * 100))}%` }}
              />
            </div>
            <div className="sm" style={{ textAlign: "center", fontWeight: 600 }}>
              {statusLabel}
            </div>
            <button type="button" className="btn-soft" onClick={handleClose}>
              Cancel
            </button>
          </div>
        )}

        {stage === "review" && (
          <div className="chat-block" style={{ gap: 10 }}>
            {previewUrl && (
              <img
                src={previewUrl}
                alt="Scanned medicine photo"
                className="scan-preview-img is-compact"
              />
            )}

            {errorMsg ? (
              <div className="warn-box">{errorMsg}</div>
            ) : items.length === 0 ? (
              <div className="warn-box">
                <b>No clear medicine names found.</b> Try a closer, well-lit photo of the printed strip, or type the name directly.
              </div>
            ) : (
              <>
                <div className="sm" style={{ fontWeight: 600 }}>
                  {matchedCount > 0
                    ? `Matched ${matchedCount} medicine${matchedCount === 1 ? "" : "s"} — confirm before adding:`
                    : "Could not auto-match these lines — edit a spelling or select to add as Not checked:"}
                </div>

                <div className="scan-review-list">
                  {items.map((it) => {
                    const saltText = it.matched ? formatItemSalts(it.matched) : "";
                    const isEditing = editingId === it.id;

                    return (
                      <div
                        key={it.id}
                        className={`scan-review-row ${it.selected ? "is-selected" : ""}`}
                      >
                        {isEditing ? (
                          <div style={{ display: "flex", gap: 6, width: "100%" }}>
                            <input
                              className="input-pill"
                              type="text"
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              style={{ height: 36, minHeight: 36, fontSize: 13 }}
                            />
                            <button
                              type="button"
                              className="chip confirm"
                              style={{ minHeight: 36, padding: "4px 10px", fontSize: 12 }}
                              disabled={recheckingId === it.id}
                              onClick={() => saveEdit(it.id)}
                            >
                              {recheckingId === it.id ? "..." : "Check"}
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="scan-check-toggle"
                              onClick={() => toggleItem(it.id)}
                              aria-pressed={it.selected}
                            >
                              <span className={`scan-checkbox ${it.selected ? "on" : ""}`}>
                                {it.selected ? "✓" : ""}
                              </span>
                              <span style={{ textAlign: "left", minWidth: 0, flex: 1 }}>
                                <span className="scan-item-title">
                                  {it.matched ? it.matched.name : it.query}
                                </span>
                                {saltText ? (
                                  <span className="scan-item-sub">{saltText}</span>
                                ) : (
                                  <span className="quick-not-checked" style={{ marginTop: 2 }}>
                                    Not matched · tap Edit or add unchecked
                                  </span>
                                )}
                              </span>
                            </button>

                            <button
                              type="button"
                              className="quick-text-btn"
                              onClick={() => startEdit(it)}
                            >
                              Edit
                            </button>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {rawText.trim() && (
              <div>
                <button
                  type="button"
                  className="timing-btn"
                  style={{ marginTop: 0, fontSize: 12 }}
                  onClick={() => setShowRaw((v) => !v)}
                >
                  {showRaw ? "− Hide raw text read" : "+ View raw text read"}
                </button>
                {showRaw && (
                  <pre className="scan-raw-pre">{rawText.trim()}</pre>
                )}
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
              {items.length > 0 && (
                <button
                  type="button"
                  className="btn-primary"
                  disabled={selectedItems.length === 0}
                  onClick={handleConfirmAdd}
                >
                  Add {selectedItems.length} medicine{selectedItems.length === 1 ? "" : "s"}
                </button>
              )}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                <button
                  type="button"
                  className="btn-soft"
                  onClick={() => {
                    resetToPick();
                    setTimeout(() => fileInputRef.current?.click(), 20);
                  }}
                >
                  Try another photo
                </button>
                <button type="button" className="btn-soft" onClick={handleClose}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
