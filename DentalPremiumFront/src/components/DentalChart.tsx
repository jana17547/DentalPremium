// src/components/karton/DentalChart.tsx
import React, { useState, useEffect } from "react";
import { Tooth, ToothState } from "../types";

interface DentalChartProps {
  upperTeeth: Tooth[];
  lowerTeeth: Tooth[];
  teethState: Record<string, ToothState>;
  onToothClick: (tooth: Tooth) => void;
}

const DentalChart: React.FC<DentalChartProps> = ({
  upperTeeth,
  lowerTeeth,
  teethState,
  onToothClick,
}) => {
  const [containerWidth, setContainerWidth] = useState(1200);
  const [chartScale, setChartScale] = useState(1);

  useEffect(() => {
    const handleResize = () => {
      const w = Math.min(window.innerWidth - 40, 1600);
      setContainerWidth(w);
      setChartScale(w / 1600);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const margin = 40 * chartScale;
  const gapUp =
    upperTeeth.length > 1
      ? (containerWidth - 2 * margin) / (upperTeeth.length - 1)
      : 0;
  const gapDown =
    lowerTeeth.length > 1
      ? (containerWidth - 2 * margin) / (lowerTeeth.length - 1)
      : 0;

  const renderTooth = (tooth: Tooth, x: number, y: number) => {
    const w = 80 * chartScale;
    const h = 120 * chartScale;
    const state = teethState[tooth.id] || {
      treatments: [],
      extraction: false,
      notes: "",
    };
    const isMissing = state.extraction;

    // Uzmi raw variantu:
    const raw = tooth.variants[0];          // već je npr. "http://localhost:5107/teeth/8/17.png"

     // ako backend ipak vrati relativnu putanju, samo tada dodaj '/'
    const src = raw.StartsWith("http") || raw.StartsWith("https")
      ? raw
      : (raw.StartsWith("/") ? raw : `/${raw}`);

    return (
      <g
        key={tooth.id}
        transform={`translate(${x}, ${y})`}
        onClick={() => onToothClick(tooth)}
        className="cursor-pointer hover:opacity-90 transition-opacity"
      >
        {isMissing ? (
          <>
            <rect
              x={0}
              y={0}
              width={w}
              height={h}
              fill="#f0f0f0"
              stroke="#ccc"
              strokeWidth={2 * chartScale}
              rx={5 * chartScale}
            />
            <text
              x={w / 2}
              y={h / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#999"
              fontSize={16 * chartScale}
              fontWeight="bold"
            >
              X
            </text>
          </>
        ) : (
          <image
            href={src}
            width={w}
            height={h}
            onError={() => console.error("❌ Failed to load image:", src)}
          />
        )}
        <text
          x={w / 2}
          y={h + 15 * chartScale}
          textAnchor="middle"
          fontSize={14 * chartScale}
          fill="#2c3e50"
          fontWeight="600"
        >
          {tooth.id}
        </text>
      </g>
    );
  };

  return (
    <div className="w-full bg-white rounded-2xl shadow-md border border-gray-200 p-4">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={containerWidth}
        height={600 * chartScale}
        viewBox={`0 0 ${containerWidth} ${600 * chartScale}`}
        className="w-full"
      >
        {/* gornja vilica */}
        {upperTeeth.map((t, i) =>
          renderTooth(t, margin + i * gapUp, 60 * chartScale)
        )}
        {/* donja vilica */}
        {lowerTeeth.map((t, i) =>
          renderTooth(t, margin + i * gapDown, 300 * chartScale)
        )}
        {/* centralna linija */}
        <path
          d={`M ${containerWidth / 2} ${30 * chartScale} L ${
            containerWidth / 2
          } ${580 * chartScale}`}
          stroke="#e2e8f0"
          strokeWidth={1.5 * chartScale}
          strokeDasharray="4 4"
        />
      </svg>
    </div>
  );
};

export default DentalChart;
