// src/components/karton/DentalChart.tsx
import React, { useState, useEffect, useRef } from "react";
import { Tooth, ToothState } from "../types";

interface Props {
  upperTeeth: Tooth[];
  lowerTeeth: Tooth[];
  teethState: Record<string, ToothState>;
  selectedTooth: Tooth | null;
  onToothClick: (tooth: Tooth) => void;
}

const INITIAL_IMPLANTS = new Set<string>(["11", "21", "26"]);

const DentalChart: React.FC<Props> = ({
  upperTeeth,
  lowerTeeth,
  teethState,
  selectedTooth,
  onToothClick,
}) => {
  const [isMobile, setIsMobile] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // dimensions & spacing
  const baseW = isMobile ? 80 : 100;
  const spacing = isMobile ? 16 : 24;
  const margin = isMobile ? 24 : 32;
  const rowGap = spacing;
  const labelGap = 16;
  const sectionGap = isMobile ? 40 : 50;

  // scales per quadrant
  const upperCrownScale = 1.7;
  const upperRootScale = 0.8;
  const lowerCrownScale = 0.8;
  const lowerRootScale = 1.7;

  // heights
  const upperCrownH = baseW * upperCrownScale;
  const upperRootH = baseW * upperRootScale;
  const lowerCrownH = baseW * lowerCrownScale;
  const lowerRootH = baseW * lowerRootScale;

  // Y positions
  const upperCrownY = margin;
  const upperRootY = upperCrownY + upperCrownH + rowGap;
  const upperLabelY = upperRootY + upperRootH + labelGap;

  const lowerCrownY = upperLabelY + sectionGap;
  const lowerRootY = lowerCrownY + lowerCrownH + rowGap;
  const lowerLabelY = lowerRootY + lowerRootH + labelGap;

  // row widths & SVG size
  const upperRowWidth = upperTeeth.length * (baseW + spacing) - spacing;
  const lowerRowWidth = lowerTeeth.length * (baseW + spacing) - spacing;
  const totalWidth = Math.max(upperRowWidth, lowerRowWidth) + margin * 2;
  const chartHeight = lowerLabelY + margin;

  const renderTooth = (
    tooth: Tooth,
    idx: number,
    baseX: number,
    crownY: number,
    rootY: number,
    labelY: number,
    isUpper: boolean
  ) => {
    const x = baseX + idx * (baseW + spacing);
    const st = teethState[tooth.id];

    // implant placeholder: always show implant images, even when selected
    const isPlaceholderImplant = !st && INITIAL_IMPLANTS.has(tooth.id);

    // choose image variants
    const crownVar = isPlaceholderImplant
      ? isUpper
        ? "Implant_g"
        : "Implant_d"
      : isUpper
      ? tooth.variants[0]
      : tooth.variants[1];
    const rootVar = isPlaceholderImplant
      ? isUpper
        ? "Implant_d"
        : "Implant_g"
      : isUpper
      ? tooth.variants[1]
      : tooth.variants[0];

    // selection highlight
    const isSel = selectedTooth?.id === tooth.id;
    const wMax = baseW;
    const hMax =
      (isUpper ? upperCrownH : lowerCrownH) +
      rowGap +
      (isUpper ? upperRootH : lowerRootH);
    const rectX = -wMax / 2 - 5;
    const rectY = crownY - 5;

    return (
      <g
        key={tooth.id}
        transform={`translate(${x},0)`}
        onClick={() => onToothClick(tooth)}
        className="cursor-pointer"
      >
        {isSel && (
          <rect
            x={rectX}
            y={rectY}
            width={wMax + 10}
            height={hMax + 10}
            rx={8}
            fill="rgba(0,150,255,0.2)"
          />
        )}
        <rect
          x={rectX}
          y={rectY}
          width={wMax + 10}
          height={hMax + 10}
          rx={8}
          fill="transparent"
          stroke={isSel ? "#3498db" : "transparent"}
          strokeWidth={isSel ? 2 : 1}
        />

        <image
          href={crownVar}
          width={baseW}
          height={isUpper ? upperCrownH : lowerCrownH}
          x={-baseW / 2}
          y={crownY}
        />
        <image
          href={rootVar}
          width={baseW}
          height={isUpper ? upperRootH : lowerRootH}
          x={-baseW / 2}
          y={rootY}
        />

        <text
          x={0}
          y={labelY}
          textAnchor="middle"
          fontSize={isMobile ? 12 : 14}
          fill="#333"
          fontWeight="500"
        >
          {tooth.id}
        </text>
      </g>
    );
  };

  const upperBaseX = (totalWidth - upperRowWidth) / 2 + margin;
  const lowerBaseX = (totalWidth - lowerRowWidth) / 2 + margin;

  return (
    <div className="overflow-auto">
      <svg
        ref={svgRef}
        width="100%"
        height={chartHeight}
        viewBox={`0 0 ${totalWidth} ${chartHeight}`}
        preserveAspectRatio="xMinYMin meet"
      >
        <g>
          {upperTeeth.map((t, i) =>
            renderTooth(
              t,
              i,
              upperBaseX,
              upperCrownY,
              upperRootY,
              upperLabelY,
              true
            )
          )}
        </g>
        <g>
          {lowerTeeth.map((t, i) =>
            renderTooth(
              t,
              i,
              lowerBaseX,
              lowerCrownY,
              lowerRootY,
              lowerLabelY,
              false
            )
          )}
        </g>
      </svg>
    </div>
  );
};

export default DentalChart;
