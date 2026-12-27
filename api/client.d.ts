// Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
export interface Position {
  fen: string
  /** White centipawns, even when Black moves. */
  cp: number
  whiteSeconds: number
  blackSeconds: number
  baseSeconds?: 900
  increment?: 10
}
export interface Prediction {
  whiteWin: number
  draw: number
  blackWin: number
  whiteScore: number
  lossRisk: number
  turn: 'b' | 'w'
  ply: number
  legal: number
  captures: number
  inCheck: boolean
}
export interface Metadata {
  version: string
  modelVersion: string
  credit: string
  source: string
  scope: string
  lossThresholdCp: number
  calibration: string
}
export interface Options {
  signal?: AbortSignal
}
export declare function createClient(baseURL?: string): {
  estimate(position: Position, options?: Options): Promise<Prediction & { meta: Metadata }>
  batch(positions: Position[], options?: Options): Promise<{ results: Prediction[]; meta: Metadata }>
}
