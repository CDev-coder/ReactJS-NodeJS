import type { CSSProperties } from "react";
import { useDragLayer } from "react-dnd";
import { BondItem, MoleculeItem } from "../types";
import BondLine from "./BondLine";

const layerStyles: CSSProperties = {
  position: "fixed",
  pointerEvents: "none",
  zIndex: 9999,
  left: 0,
  top: 0,
  width: "100%",
  height: "100%",
};

export const CustomDragLayer = () => {
  const { itemType, isDragging, item, clientOffset, sourceClientOffset } =
    useDragLayer((monitor) => ({
      item: monitor.getItem() as MoleculeItem | BondItem | null,
      itemType: monitor.getItemType(),
      clientOffset: monitor.getClientOffset(),
      sourceClientOffset: monitor.getSourceClientOffset(),
      isDragging: monitor.isDragging(),
    }));

  if (!isDragging || !item) {
    return null;
  }

  const width = item.width ?? 60;
  const height = item.height ?? 60;

  // Center the drag preview directly under the pointer so visual position matches drop target
  const x = clientOffset
    ? clientOffset.x - width / 2
    : sourceClientOffset
      ? sourceClientOffset.x
      : null;
  const y = clientOffset
    ? clientOffset.y - height / 2
    : sourceClientOffset
      ? sourceClientOffset.y
      : null;

  if (x === null || y === null) {
    return null;
  }

  const transform = `translate3d(${x}px, ${y}px, 0) scale(1.06)`;

  return (
    <div style={layerStyles} aria-hidden="true">
      <div
        style={{
          transform,
          transformOrigin: "center center",
          width: `${width}px`,
          height: `${height}px`,
          pointerEvents: "none",
        }}
      >
        {itemType === "MOLECULE" && "formula" in item && (
          <div
            className="moleculeDiv dragPreviewCard"
            style={{
              width: `${width}px`,
              height: `${height}px`,
              border: "2px solid #1890ff",
              backgroundColor: "rgba(227, 242, 253, 0.95)",
              color: item.formula === "C" ? "white" : "#111",
              boxShadow: "0 8px 20px rgba(0, 0, 0, 0.25)",
              pointerEvents: "none",
            }}
          >
            <div
              className={`moleculeImage ${item.formula}_Image`}
              style={{
                width: `${Math.max(width - 10, 30)}px`,
                height: `${Math.max(height - 10, 30)}px`,
              }}
            />
            <div className="moleculeLabel">{item.formula}</div>
          </div>
        )}
        {itemType === "BOND" && "bondType" in item && (
          <div
            className="bondDiv dragPreviewCard"
            style={{
              width: `${width}px`,
              height: `${height}px`,
              border: "2px solid #1890ff",
              backgroundColor: "rgba(227, 242, 253, 0.95)",
              boxShadow: "0 8px 20px rgba(0, 0, 0, 0.25)",
              pointerEvents: "none",
            }}
          >
            <BondLine
              parentType="Bond"
              lineType={item.bondType}
              parentHeight={height}
            />
          </div>
        )}
      </div>
    </div>
  );
};
