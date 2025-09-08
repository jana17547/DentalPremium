// src/components/karton/ToothActions.tsx
import React, { useRef, useState, useEffect } from "react";
import { Tooth, Treatment, ToothState } from "../types";

interface Props {
  tooth: Tooth;
  state: ToothState;
  notes: string;
  treatments: Treatment[];
  onClose: () => void;
  onNotesChange: (txt: string) => void;
  onToggleExtraction: () => void;
  onTreatmentSelect: (t: Treatment) => void;
  onConditionPaint: (id: string, data: { crown: string; root: string }) => void;
}

const CANVAS_SIZE = 200;
const TOP_CANVAS_HEIGHT = CANVAS_SIZE * 1.5;
const PALETTE = [
  "#FF6B6B",
  "#F4A261",
  "#E9C46A",
  "#2A9D8F",
  "#264653",
  "#8AB17D",
];

const ToothActions: React.FC<Props> = ({
  tooth,
  state,
  notes,
  treatments,
  onClose,
  onNotesChange,
  onToggleExtraction,
  onTreatmentSelect,
  onConditionPaint,
}) => {
  const topRef = useRef<HTMLCanvasElement>(null);
  const bottomRef = useRef<HTMLCanvasElement>(null);
  const [painting, setPainting] = useState(false);
  const [activeRef, setActiveRef] =
    useState<React.RefObject<HTMLCanvasElement> | null>(null);
  const [brushColor, setBrushColor] = useState(PALETTE[0]);
  const [brushSize, setBrushSize] = useState(12);

  const imgTopSrc = tooth.variants[0];
  const imgBottomSrc = tooth.variants[1];

  // should draw implant if any implant treatment selected
  const hasImplant = state.treatments.some(
    (t) => t.category === "IMPLANTOLOGIJA"
  );
  // should highlight if extraction or any oral surgery
  const shouldHighlight =
    state.extraction ||
    state.treatments.some((t) => t.category === "ORALNA HIRURGIJA");

  const drawPart = (
    ref: React.RefObject<HTMLCanvasElement>,
    src: string,
    w: number,
    h: number,
    isTop: boolean
  ) => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const drawSrc = hasImplant
      ? `/zubi/${isTop ? "sraf_g.png" : "sraf_d.png"}`
      : src;
    const img = new Image();
    img.src = drawSrc;
    img.onload = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      if (shouldHighlight) {
        ctx.fillStyle = "rgba(255,0,0,0.4)";
        ctx.fillRect(0, 0, w, h);
      }
    };
  };

  useEffect(() => {
    drawPart(topRef, imgTopSrc, CANVAS_SIZE, TOP_CANVAS_HEIGHT, true);
    drawPart(bottomRef, imgBottomSrc, CANVAS_SIZE, CANVAS_SIZE, false);
  }, [imgTopSrc, imgBottomSrc, tooth.id, hasImplant, shouldHighlight]);

  const startPaint =
    (ref: React.RefObject<HTMLCanvasElement>) => (e: React.MouseEvent) => {
      const canvas = ref.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const ctx = canvas.getContext("2d")!;
      ctx.strokeStyle = brushColor;
      ctx.lineWidth = brushSize;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
      setActiveRef(ref);
      setPainting(true);
    };

  const paint = (e: React.MouseEvent) => {
    if (!painting || !activeRef?.current) return;
    const canvas = activeRef.current;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d")!;
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
  };

  const endPaint = () => {
    if (!painting) return;
    setPainting(false);
    setActiveRef(null);
  };

  const savePaint = () => {
  // Eksportuj crown
  const crownCanvas = document.createElement("canvas");
  crownCanvas.width = CANVAS_SIZE;
  crownCanvas.height = TOP_CANVAS_HEIGHT;
  const crownCtx = crownCanvas.getContext("2d")!;
  if (topRef.current) crownCtx.drawImage(topRef.current, 0, 0);
  const crownDataUrl = crownCanvas.toDataURL("image/png");

  // Eksportuj root
  const rootCanvas = document.createElement("canvas");
  rootCanvas.width = CANVAS_SIZE;
  rootCanvas.height = CANVAS_SIZE;
  const rootCtx = rootCanvas.getContext("2d")!;
  if (bottomRef.current) rootCtx.drawImage(bottomRef.current, 0, 0);
  const rootDataUrl = rootCanvas.toDataURL("image/png");

  // Pozovi parent callback za svaki deo posebno
  onConditionPaint(tooth.id, { crown: crownDataUrl, root: rootDataUrl });
};

  const resetPaint = () => {
    drawPart(topRef, imgTopSrc, CANVAS_SIZE, TOP_CANVAS_HEIGHT, true);
    drawPart(bottomRef, imgBottomSrc, CANVAS_SIZE, CANVAS_SIZE, false);
  };

  const grouped = treatments.reduce<Record<string, Treatment[]>>((acc, t) => {
    (acc[t.category] = acc[t.category] || []).push(t);
    return acc;
  }, {});

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mt-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Zub {tooth.id}</h2>
          <p className="text-gray-600">
            {tooth.name} — {tooth.quadrant}
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 text-2xl"
        >
          &times;
        </button>
      </div>

      {/* Painter */}
      <div className="space-y-2">
        <label className="block font-medium">Bojenje zuba</label>
        <div className="flex justify-center space-x-4">
          <canvas
            ref={topRef}
            width={CANVAS_SIZE}
            height={TOP_CANVAS_HEIGHT}
            className="border border-gray-200 rounded-lg"
            onMouseDown={startPaint(topRef)}
            onMouseMove={paint}
            onMouseUp={endPaint}
            onMouseLeave={endPaint}
          />
          <canvas
            ref={bottomRef}
            width={CANVAS_SIZE}
            height={CANVAS_SIZE}
            className="border border-gray-200 rounded-lg"
            onMouseDown={startPaint(bottomRef)}
            onMouseMove={paint}
            onMouseUp={endPaint}
            onMouseLeave={endPaint}
          />
        </div>
        <div className="flex justify-center space-x-2">
          {PALETTE.map((col) => (
            <button
              key={col}
              onClick={() => setBrushColor(col)}
              className={`w-6 h-6 rounded-full border-2 ${
                brushColor === col ? "border-blue-500" : "border-gray-300"
              }`}
              style={{ backgroundColor: col }}
            />
          ))}
        </div>
        <div className="flex items-center space-x-4 justify-center">
          <div className="flex items-center space-x-1">
            <span>Debljina:</span>
            <input
              type="range"
              min={2}
              max={50}
              value={brushSize}
              onChange={(e) => setBrushSize(+e.target.value)}
            />
          </div>
          <button
            onClick={savePaint}
            className="bg-blue-500 text-white px-4 py-1 rounded-lg hover:bg-blue-600"
          >
            Sačuvaj
          </button>
          <button
            onClick={resetPaint}
            className="bg-gray-300 text-gray-800 px-4 py-1 rounded-lg hover:bg-gray-400"
          >
            Resetuj
          </button>
        </div>
      </div>

      {/* Treatments */}
      <div>
        <h3 className="font-medium mb-4">Dodaj tretman</h3>
        {Object.entries(grouped).map(([cat, items]) => (
          <div key={cat} className="mb-6">
            <h4 className="text-lg font-semibold text-gray-700 mb-2">{cat}</h4>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {items.map((tr) => {
                const sel = state.treatments.some((x) => x.id === tr.id);
                return (
                  <button
                    key={tr.id}
                    onClick={() => onTreatmentSelect(tr)}
                    className={`flex justify-between items-center p-3 rounded-lg border ${
                      sel ? "text-white" : "text-gray-800 hover:bg-gray-50"
                    }`}
                    style={{
                      backgroundColor: sel ? tr.color : "transparent",
                      borderColor: tr.color,
                    }}
                  >
                    <span>{tr.name}</span>
                    <span className="ml-2 text-xs">{tr.price}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Selected Treatments */}
      {state.treatments.length > 0 && (
        <div>
          <h3 className="font-medium mb-2">Izabrani tretmani</h3>
          <ul className="space-y-2">
            {state.treatments.map((t) => (
              <li
                key={t.id}
                className="flex justify-between items-center p-2 rounded-lg"
                style={{ backgroundColor: `${t.color}20` }}
              >
                <span>{t.name}</span>
                <button
                  onClick={() => onTreatmentSelect(t)}
                  className="text-red-500 hover:text-red-600"
                >
                  −
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Notes */}
      <div>
        <label className="block text-gray-700 font-medium mb-1">Beleške</label>
        <textarea
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          onBlur={() => onNotesChange(notes)}
          className="w-full h-24 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-300 resize-none text-sm"
        />
      </div>

      {/* Extraction */}
      <button
        onClick={onToggleExtraction}
        className={`w-full py-2 rounded-lg font-medium ${
          state.extraction
            ? "bg-red-500 text-white hover:bg-red-600"
            : "bg-gray-100 text-gray-800 hover:bg-gray-200"
        }`}
      >
        {state.extraction
          ? "Predviđen za ekstrakciju"
          : "Označi za ekstrakciju"}
      </button>
    </div>
  );
};

export default ToothActions;
