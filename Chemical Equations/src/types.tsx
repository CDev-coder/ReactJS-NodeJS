export interface GridCellCoords {
  col: number;
  row: number;
}

export interface MoleculeItem {
  mapIndex?: number;
  id: string;
  formula: string;
  width?: number;
  height?: number;
  parentId?: string | null;
  spawnPoint?: { name: string };
  attachedMolecules?: MoleculeItem[];
  snappedToGrid?: GridCellCoords;
  sourceCell?: GridCellCoords;
}

export interface BondItem {
  mapIndex?: number;
  id: string;
  bondType: string;
  width?: number;
  height?: number;
  parentId?: string | null;
  attachedMolecules?: BondItem[];
  spawnPoint?: { name: string };
  snappedToGrid?: GridCellCoords;
  sourceCell?: GridCellCoords;
}

export interface ReactionZoneItem {
  id?: string;
  formula?: string;
  bondType?: string;
  col: number;
  row: number;
}

export interface CombinationRule {
  reactants: string[];
  product: string;
  snapDistance?: number;
}

export interface MoleculeProps extends MoleculeItem {
  style?: React.CSSProperties;
}

export interface BondProps extends BondItem {
  style?: React.CSSProperties;
}
