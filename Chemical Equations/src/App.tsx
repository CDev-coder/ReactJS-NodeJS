import { useState, useRef, useMemo, useCallback, useEffect } from "react";
import { Molecule } from "./components/Molecule";
import { ReactionZone } from "./components/ReactionZone";
import { BondItem, MoleculeItem, ReactionZoneItem } from "./types";
import { Bond } from "./components/Bond";
import { CustomDragLayer } from "./components/CustomDragLayer";
import { useLanguage } from "./components/translator";
import useIsMobile from "./utils/useIsMobile";

export default function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { toggleLanguage, getText, language } = useLanguage();

  const isMobile = useIsMobile();
  const [mobilePaletteTab, setMobilePaletteTab] = useState<"molecules" | "bonds">(
    "molecules"
  );
  const MOLECULE_SIZE = isMobile ? 44 : 60;
  const GRID_SIZE = isMobile ? 48 : MOLECULE_SIZE + 10;
  const GRID_COLUMNS = isMobile ? 6 : 12;
  const GRID_ROWS = 6;

  const MOD_OBJ = useMemo(
    () => ({
      H: { name: getText("hydrogenOption") },
      O: { name: getText("oxygenOption") },
      C: { name: getText("carbonOption") },
      N: { name: getText("nitrogenOption") },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [language]
  );

  const BON_OBJ = useMemo(
    () => ({
      V1: { name: getText("singleBondOption") },
      V1S: { name: getText("singleBondOption") },
      V1D1: { name: getText("singleBondOption") },
      V1D2: { name: getText("singleBondOption") },
      V2: { name: getText("doubleBondOption") },
      V2S: { name: getText("doubleBondOption") },
      V2D1: { name: getText("doubleBondOption") },
      V2D2: { name: getText("doubleBondOption") },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [language]
  );

  const [reactionGrid, setReactionGrid] = useState<ReactionZoneItem[]>([]);
  const [molecules, setMolecules] = useState<MoleculeItem[]>([]);

  const updateMolecules = useCallback(() => {
    const newMolecules = Object.entries(MOD_OBJ).flatMap(
      ([formula, point], i) => [
        {
          id: `${formula.toLowerCase()}-${i}`,
          formula,
          ...point,
          width: MOLECULE_SIZE,
          height: MOLECULE_SIZE,
          spawnPoint: point,
        },
      ]
    );
    setMolecules(newMolecules);
  }, [MOD_OBJ, MOLECULE_SIZE]);

  useEffect(() => {
    updateMolecules();
  }, [updateMolecules]);

  const [bonds, setBonds] = useState<BondItem[]>([]);

  const updateBonds = useCallback(() => {
    const newBonds = Object.entries(BON_OBJ).flatMap(([bondType, point], i) => [
      {
        id: `${bondType.toLowerCase()}-${i}`,
        bondType,
        ...point,
        width: MOLECULE_SIZE,
        height: MOLECULE_SIZE,
        spawnPoint: point,
      },
    ]);
    setBonds(newBonds);
  }, [BON_OBJ, MOLECULE_SIZE]);

  useEffect(() => {
    updateBonds();
  }, [updateBonds]);

  const handleReactionZoneDrop = useCallback(
    (item: MoleculeItem | BondItem, col: number, row: number) => {
      setReactionGrid((prev) => {
        if (item.sourceCell) {
          const { col: fromCol, row: fromRow } = item.sourceCell;
          if (fromCol === col && fromRow === row) {
            return prev;
          }
          const movingItem = prev.find(
            (i) => i.col === fromCol && i.row === fromRow
          );
          if (!movingItem) {
            return prev;
          }
          const targetItem = prev.find((i) => i.col === col && i.row === row);
          const rest = prev.filter(
            (i) =>
              !(i.col === fromCol && i.row === fromRow) &&
              !(i.col === col && i.row === row)
          );
          const updated = [...rest, { ...movingItem, col, row }];
          if (targetItem) {
            updated.push({ ...targetItem, col: fromCol, row: fromRow });
          }
          return updated;
        }

        const filtered = prev.filter((i) => !(i.col === col && i.row === row));
        if ("formula" in item) {
          const cloneId = `clone-${Date.now()}-${item.formula}`;
          return [
            ...filtered,
            { formula: item.formula, col, row, id: cloneId },
          ];
        }
        const cloneId = `clone-${Date.now()}-${item.bondType}`;
        return [
          ...filtered,
          { bondType: item.bondType, col, row, id: cloneId },
        ];
      });
    },
    []
  );

  const handleRemoveFromGrid = useCallback((col: number, row: number) => {
    setReactionGrid((prev) =>
      prev.filter((i) => !(i.col === col && i.row === row))
    );
  }, []);

  const handleClearGrid = useCallback(() => {
    setReactionGrid([]);
  }, []);

  const handleLangaugeChange = () => {
    toggleLanguage();
  };

  const reactionZoneProps = useMemo(
    () => ({
      reaction: reactionGrid,
      grid_size: GRID_SIZE,
      grid_columns: GRID_COLUMNS,
      grid_rows: GRID_ROWS,
      onDrop: handleReactionZoneDrop,
      onRemove: handleRemoveFromGrid,
      onClear: handleClearGrid,
    }),
    [
      reactionGrid,
      GRID_SIZE,
      GRID_COLUMNS,
      GRID_ROWS,
      handleReactionZoneDrop,
      handleRemoveFromGrid,
      handleClearGrid,
    ]
  );

  const renderMolecules = () => (
    <div className="moleculeWrapper">
      {molecules
        .filter((mol) => !mol.id.startsWith("clone-"))
        .map((molecule) => (
          <Molecule
            key={molecule.id}
            {...molecule}
            spawnPoint={molecule.spawnPoint}
            style={{
              ...(molecule.parentId && {
                transform: "scale(0.8)",
                opacity: 0.8,
                borderStyle: "dashed",
                zIndex: 1,
              }),
            }}
          />
        ))}
    </div>
  );

  const renderBonds = () => (
    <div className="bondWrapper">
      {bonds
        .filter((bon) => !bon.id.startsWith("clone-"))
        .map((bond) => (
          <Bond
            key={bond.id}
            {...bond}
            style={{
              ...(bond.parentId && {
                transform: "scale(0.8)",
                opacity: 0.8,
                borderStyle: "dashed",
                zIndex: 1,
              }),
            }}
          />
        ))}
    </div>
  );

  return (
    <div className={`parentDiv ${isMobile ? "mobileLayout" : ""}`} ref={containerRef}>
      <CustomDragLayer />
      {isMobile ? (
        <div className="mobileShell">
          <header className="mobileTopBar">
            <h1 className="mobileTitle">
              <a href="" className="mobileLogoLink">
                <img className="chemLogo" src="./chemical-formula.svg" />
              </a>
              <span>{getText("titleText")}</span>
            </h1>
            <button
              className="langButton mobileLangButton"
              onClick={(e) => {
                e.stopPropagation();
                handleLangaugeChange();
              }}
            >
              {language.toUpperCase()}
            </button>
          </header>

          <main className="mobileWorkspace">
            <div className="reactionZoneDiv">
              <ReactionZone {...reactionZoneProps} />
            </div>
          </main>

          <section className="mobileDock" aria-label="Molecule and bond palette">
            <div className="mobileDockTabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mobilePaletteTab === "molecules"}
                className={`mobileDockTab ${
                  mobilePaletteTab === "molecules" ? "active" : ""
                }`}
                onClick={() => setMobilePaletteTab("molecules")}
              >
                {getText("moleculeSection")}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobilePaletteTab === "bonds"}
                className={`mobileDockTab ${
                  mobilePaletteTab === "bonds" ? "active" : ""
                }`}
                onClick={() => setMobilePaletteTab("bonds")}
              >
                {getText("bondSection")}
              </button>
            </div>
            <div className="mobileDockTray">
              {mobilePaletteTab === "molecules"
                ? renderMolecules()
                : renderBonds()}
            </div>
          </section>
        </div>
      ) : (
        <>
          <div className="titleDiv">
            <h1 style={{ color: "#2c3e50", marginBottom: "24px" }}>
              <a href="" style={{ marginRight: "5px" }}>
                <img className="chemLogo" src="./chemical-formula.svg" />
              </a>
              {getText("titleText")}
            </h1>
          </div>
          <div className="workSpaceAreaDiv">
            <div className="langDiv">
              <button
                className="langButton"
                onClick={(e) => {
                  e.stopPropagation();
                  handleLangaugeChange();
                }}
              >
                {getText("langButton")}
              </button>
            </div>
            <div className="draggableAreaDiv">
              <div className="moleculeSectionContainer">
                <h3
                  style={{
                    color: "#34495e",
                    marginBottom: "12px",
                    textAlign: "center",
                  }}
                >
                  {getText("moleculeSection")}
                </h3>
                <div className="moleculeSectionDiv">{renderMolecules()}</div>
              </div>
              <div className="bondSectionContainer">
                <h3 className="bondSectionHeader">{getText("bondSection")}</h3>
                <div className="bondSectionDiv">{renderBonds()}</div>
              </div>
            </div>
            <div className="reactionZoneDiv">
              <ReactionZone {...reactionZoneProps} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
