import React from "react";

interface SvgLineProps {
  width?: number;
  height?: number;
  parentWidth?: number;
  parentHeight?: number;
  color?: string;
  className?: string;
  lineType?: string;
  parentType: string;
}

const VIEWBOX_SIZE = 48;
const CENTER = VIEWBOX_SIZE / 2;
const LINE_START = 7;
const LINE_END = VIEWBOX_SIZE - 7;
const DOUBLE_OFFSET = 5;

const getRotationAngle = (lineType: string): number => {
  switch (lineType) {
    case "V1S":
    case "V2S":
      return -90;
    case "V1D1":
    case "V2D1":
      return -45;
    case "V1D2":
    case "V2D2":
      return 45;
    default:
      return 0;
  }
};

const isDoubleBond = (lineType: string): boolean => {
  return (
    lineType === "V2" ||
    lineType === "V2S" ||
    lineType === "V2D1" ||
    lineType === "V2D2"
  );
};

const BondLine: React.FC<SvgLineProps> = ({
  color = "black",
  className = "",
  lineType = "",
  parentWidth,
  parentHeight,
}) => {
  const angle = getRotationAngle(lineType);
  const doubleBond = isDoubleBond(lineType);
  const targetSize = parentHeight || parentWidth;
  const svgSize = targetSize ? Math.max(Math.round(targetSize * 0.78), 28) : 40;

  return (
    <div className="bondLine" id={"bondLine_" + lineType}>
      <svg
        width={svgSize}
        height={svgSize}
        viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
        xmlns="http://www.w3.org/2000/svg"
        className={className + "_SVG"}
        role="img"
        aria-label="Line"
      >
        <g transform={`rotate(${angle} ${CENTER} ${CENTER})`}>
          {doubleBond ? (
            <>
              <line
                x1={LINE_START}
                y1={CENTER - DOUBLE_OFFSET}
                x2={LINE_END}
                y2={CENTER - DOUBLE_OFFSET}
                stroke={color}
                strokeWidth={4}
                strokeLinecap="round"
              />
              <line
                x1={LINE_START}
                y1={CENTER + DOUBLE_OFFSET}
                x2={LINE_END}
                y2={CENTER + DOUBLE_OFFSET}
                stroke={color}
                strokeWidth={4}
                strokeLinecap="round"
              />
            </>
          ) : (
            <line
              x1={LINE_START}
              y1={CENTER}
              x2={LINE_END}
              y2={CENTER}
              stroke={color}
              strokeWidth={4}
              strokeLinecap="round"
            />
          )}
        </g>
      </svg>
    </div>
  );
};

export default BondLine;
