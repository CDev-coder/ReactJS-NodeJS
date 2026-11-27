import { useDrag } from "react-dnd";
import { useRef, useState } from "react";
import { BondProps } from "../types";
import BondLine from "./BondLine";

export const Bond = ({
  id,
  bondType,
  width = 60,
  height = 60,
  parentId,
  spawnPoint,
  style,
}: BondProps) => {
  const divRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const [{ isDragging }, drag] = useDrag(
    () => ({
      type: "BOND",
      item: { id, bondType, width, height, parentId, spawnPoint },
      collect: (monitor) => ({
        isDragging: !!monitor.isDragging(),
      }),
    }),
    [id, bondType, width, height, parentId, spawnPoint]
  );

  drag(divRef);

  return (
    <div
      className="bondMaster"
      id={"bondMaster_" + bondType}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        className="bondDiv"
        id={"bondDiv_" + bondType}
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
          ...style,
        }}
        data-testid={`bond-${bondType}`}
      >
        <BondLine
          parentType="Bond"
          lineType={bondType}
          parentHeight={height}
        />
      </div>
      <div className="obj_Label">{spawnPoint && spawnPoint.name}</div>
    </div>
  );
};
