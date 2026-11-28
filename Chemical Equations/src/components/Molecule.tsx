import { useDrag } from "react-dnd";
import { useRef, useState } from "react";
import { MoleculeProps } from "../types";

export const Molecule = ({
  id,
  formula,
  width = 55,
  height = 55,
  parentId,
  spawnPoint,
  style,
}: MoleculeProps) => {
  const divRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: "MOLECULE",
      item: { id, formula, width, height, parentId, spawnPoint },
      collect: (monitor) => ({
        isDragging: !!monitor.isDragging(),
      }),
    }),
    [id, formula, width, height, parentId, spawnPoint]
  );

  drag(divRef);

  return (
    <div
      className="moleculeMaster"
      id={"moleculeMaster_" + formula}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className="moleculeDiv"
        id={"moleculeDiv_" + formula}
        ref={divRef}
        style={{
          width: `${width}px`,
          height: `${height}px`,
          border: parentId ? "1px dashed #666" : "2px solid #333",
          backgroundColor: hovered
            ? "rgb(129, 212, 250)"
            : spawnPoint
              ? "#e3f2fd"
              : "rgba(255, 255, 255, 0.9)",
          opacity: isDragging ? 0.4 : 1,
          zIndex: parentId ? 1 : 2,
          cursor: isDragging ? "grabbing" : "grab",
          transition: "background-color 0.15s ease, opacity 0.15s ease",
          fontSize: parentId ? "0.8em" : "1em",
          color: formula === "C" ? "white" : "",
          ...style,
        }}
        data-testid={`molecule-${formula}`}
      >
        <div
          className={"moleculeImage " + formula + "_Image"}
          style={{
            width: `${Math.max(width - 10, 30)}px`,
            height: `${Math.max(height - 10, 30)}px`,
          }}
        />
        <div className="moleculeLabel">{formula}</div>
      </div>
      <div className="obj_Label">{spawnPoint && spawnPoint.name}</div>
    </div>
  );
};
