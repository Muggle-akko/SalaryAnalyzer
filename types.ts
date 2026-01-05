
export enum CalcMode {
  MARGIN_SOLVER = 'MARGIN_SOLVER',
  PRICE_SOLVER = 'PRICE_SOLVER'
}

export interface SingleResult {
  profitAmount: number;
  margin: number;
  markup: number;
  sellingPrice: number;
}

export interface CalculationResult {
  primary: SingleResult;
  secondary?: SingleResult;
  costPrice: number;
}
