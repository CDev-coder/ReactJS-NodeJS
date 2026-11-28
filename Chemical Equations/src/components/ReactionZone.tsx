import { useDrag, useDrop } from "react-dnd";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  BondItem,
  GridCellCoords,
  MoleculeItem,
  ReactionZoneItem,
} from "../types";
import BondLine from "./BondLine";
import { useLanguage } from "./translator";

const GRID_GAP = 2;

interface ReactionZoneProps {
  reaction: ReactionZoneItem[];
  grid_size: number;
  grid_columns: number;
  grid_rows: number;
  onDrop: (item: MoleculeItem | BondItem, col: number, row: number) => void;
  onRemove: (col: number, row: number) => void;
  onClear: () => void;
}

interface DraggableGridItemProps {
  item: ReactionZoneItem;
  col: number;
  row: number;
  gridSize: number;
  onRemove: (col: number, row: number) => void;
}

const DraggableGridItem = ({
  item,
  col,
  row,
  gridSize,
  onRemove,
}: DraggableGridItemProps) => {
  const itemRef = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: item.formula ? "MOLECULE" : "BOND",
      item: () => {
        const base = {
          id: item.id ?? `grid-${col}-${row}`,
          width: gridSize,
          height: gridSize,
          sourceCell: { col, row },
        };
        if (item.formula) {
          return { ...base, formula: item.formula } satisfies MoleculeItem;
        }
        return {
          ...base,
          bondType: item.bondType ?? "V1",
        } satisfies BondItem;
      },
      end: (_dragged, monitor) => {
        if (!monitor.didDrop()) {
          onRemove(col, row);
        }
      },
      collect: (monitor) => ({
        isDragging: !!monitor.isDragging(),
      }),
    }),
    [item.id, item.formula, item.bondType, col, row, gridSize, onRemove]
  );

  drag(itemRef);

  return (
    <div
      ref={itemRef}
      className="reactionGridDraggable"
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        cursor: isDragging ? "grabbing" : "grab",
        opacity: isDragging ? 0.35 : 1,
        touchAction: "none",
        userSelect: "none",
      }}
    >
      {item.formula && (
        <>
          <div
            className={"dropImage " + item.formula + "_Image"}
            style={{
              width: `${Math.max(gridSize - 12, 30)}px`,
              height: `${Math.max(gridSize - 12, 30)}px`,
            }}
          />
          <span className={"dropSpan " + item.formula + "_Text"}>
            {item.formula}
          </span>
        </>
      )}
      {item.bondType && (
        <BondLine
          parentType="Grid"
          lineType={item.bondType}
          parentWidth={gridSize}
          parentHeight={gridSize}
        />
      )}
      <button
        type="button"
        className="reactionZoneButton"
        aria-label="Remove item"
        style={{
          position: "absolute",
          top: "1px",
          right: "2px",
          background: "#ff4d4f",
          color: "white",
          border: "none",
          borderRadius: "50%",
          width: `${Math.max(Math.round(gridSize / 3), 18)}px`,
          height: `${Math.max(Math.round(gridSize / 3), 18)}px`,
          fontSize: "12px",
          lineHeight: 1,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 1px 2px rgba(0,0,0,0.2)",
          zIndex: 4,
        }}
        onMouseDown={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          onRemove(col, row);
        }}
        onTouchStart={(e) => {
          e.stopPropagation();
          e.preventDefault();
          onRemove(col, row);
        }}
      >
        ×
      </button>
    </div>
  );
};

export const ReactionZone = ({
  reaction,
  grid_size,
  grid_columns,
  grid_rows,
  onDrop,
  onRemove,
  onClear,
}: ReactionZoneProps) => {
  const { getText } = useLanguage();
  const dropTargetRef = useRef<HTMLDivElement | null>(null);
  const [hoverCell, setHoverCell] = useState<GridCellCoords | null>(null);

  const getCellFromOffset = useCallback(
    (offset: { x: number; y: number } | null): GridCellCoords | null => {
      if (!offset || !dropTargetRef.current) return null;
      const gridRect = dropTargetRef.current.getBoundingClientRect();

      const relativeX = offset.x - gridRect.left;
      const relativeY = offset.y - gridRect.top;

      if (
        relativeX < 0 ||
        relativeY < 0 ||
        relativeX >= gridRect.width ||
        relativeY >= gridRect.height
      ) {
        return null;
      }

      const stepX = (gridRect.width + GRID_GAP) / grid_columns;
      const stepY = (gridRect.height + GRID_GAP) / grid_rows;

      const col = Math.min(
        grid_columns - 1,
        Math.max(0, Math.floor(relativeX / stepX))
      );
      const row = Math.min(
        grid_rows - 1,
        Math.max(0, Math.floor(relativeY / stepY))
      );
      return { col, row };
    },
    [grid_columns, grid_rows]
  );

  const [{ isOver }, drop] = useDrop<
    MoleculeItem | BondItem,
    void,
    { isOver: boolean }
  >(
    () => ({
      accept: ["MOLECULE", "BOND"],
      hover: (_item, monitor) => {
        const cell = getCellFromOffset(monitor.getClientOffset());
        setHoverCell((prev) => {
          if (!cell && !prev) return prev;
          if (cell && prev && cell.col === prev.col && cell.row === prev.row) {
            return prev;
          }
          return cell;
        });
      },
      drop: (item, monitor) => {
        setHoverCell(null);
        const dropOffset =
          monitor.getClientOffset() ?? monitor.getSourceClientOffset();
        const cell = getCellFromOffset(dropOffset);
        if (cell) {
          onDrop(item, cell.col, cell.row);
        }
      },
      collect: (monitor) => ({
        isOver: !!monitor.isOver(),
      }),
    }),
    [getCellFromOffset, onDrop]
  );

  useEffect(() => {
    if (!isOver) {
      setHoverCell(null);
    }
  }, [isOver]);

  const combinedRef = useCallback(
    (node: HTMLDivElement | null) => {
      drop(node);
      dropTargetRef.current = node;
    },
    [drop]
  );

  const buildEquation = () => {
    const currentFormula = [...reaction]
      .sort((a, b) => a.row - b.row || a.col - b.col)
      .map((item) => (item.formula ? item.formula : ""))
      .filter((formula) => formula !== "");

    return <>{currentFormula.join(" + ")}</>;
  };

  return (
    <div className="reactionSpace">
      <div className="reactionHeader">
        <h3 style={{ marginTop: 0, marginBottom: "12px", color: "#333" }}>
          {getText("reactionTitle")}
        </h3>
        <div className="reactionHeaderButtonDiv">
          <button
            className="reactionHeaderButton"
            onClick={(e) => {
              e.stopPropagation();
              onClear();
            }}
          >
            {getText("clearButton")}
          </button>
        </div>
      </div>
      <div
        className="GridContainer"
        ref={combinedRef}
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${grid_columns}, ${grid_size}px)`,
          gridTemplateRows: `repeat(${grid_rows}, ${grid_size}px)`,
          gap: `${GRID_GAP}px`,
          marginBottom: "10px",
        }}
      >
        {Array.from({ length: grid_rows * grid_columns }).map((_, index) => {
          const col = index % grid_columns;
          const row = Math.floor(index / grid_columns);
          const item = reaction.find((i) => i.col === col && i.row === row);
          const isTargetCell =
            hoverCell !== null &&
            hoverCell.col === col &&
            hoverCell.row === row;

          return (
            <div
              className="reactionZoneCell"
              id={"reactionZone_" + index}
              key={`${row}-${col}`}
              data-col={col}
              data-row={row}
              style={{
                width: grid_size,
                height: grid_size,
                border: isTargetCell
                  ? "2px dashed #1890ff"
                  : "1px solid #000000",
                borderRadius: "4px",
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                backgroundColor: isTargetCell
                  ? "#bae7ff"
                  : item
                    ? "#e6f7ff"
                    : "white",
                transition: "background-color 0.12s ease, border-color 0.12s ease",
              }}
            >
              {item && (
                <DraggableGridItem
                  item={item}
                  col={col}
                  row={row}
                  gridSize={grid_size}
                  onRemove={onRemove}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className="equalAreaDiv">
        <div style={{ fontSize: "0.9em", marginBottom: "4px" }}>
          {getText("equationTitle")}
        </div>
        <div style={{ fontSize: "1.2em", fontWeight: 500 }}>
          {reaction.length > 0 ? buildEquation() : <span>Empty</span>}
        </div>
      </div>
    </div>
  );
};
