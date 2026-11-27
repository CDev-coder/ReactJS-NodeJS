import type { ReactNode } from "react";
import { DndProvider } from "react-dnd";
import { TouchBackend } from "react-dnd-touch-backend";

const touchBackendOptions = {
  enableMouseEvents: true,
  enableTouchEvents: true,
  enableKeyboardEvents: true,
  ignoreContextMenu: true,
  delayTouchStart: 0,
  delayMouseStart: 0,
  touchSlop: 2,
};

export const DndProviderWrapper = ({ children }: { children: ReactNode }) => {
  return (
    <DndProvider backend={TouchBackend} options={touchBackendOptions}>
      {children}
    </DndProvider>
  );
};
