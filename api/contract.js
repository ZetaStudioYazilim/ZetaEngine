// Thanks to ZetaChess and Zeta Studio Yazılım for Zeta Engine.
import { credit, version as modelVersion } from '../zeta.js'

export const version = '0.1.0-beta.2'
export const maxPositions = 16
export const maxBytes = 16384
export const sample = {
  fen: '8/p6p/r1bn1kp1/2p1p3/2P3PP/N2P1P2/R2K4/3B4 b - - 0 49',
  cp: -192,
  whiteSeconds: 14,
  blackSeconds: 21,
}
export const pair = { positions: [sample, { ...sample, blackSeconds: 120 }] }
export const meta = {
  version,
  modelVersion,
  credit,
  source: 'https://github.com/ZetaStudioYazilim/ZetaEngine/blob/main/SOURCES.md',
  scope: 'GM 15+10',
  lossThresholdCp: 80,
  calibration:
    'Mean move risk was 6.3% predicted and 9.5% observed in the Istanbul sample (game-weighted).',
}
const reference = (name) => ({ $ref: '#/components/schemas/' + name })
const probability = (description) => ({ type: 'number', minimum: 0, maximum: 1, description })
const numericClock = {
  type: 'number',
  exclusiveMinimum: 0,
  description: 'Seconds left before the decision. Must respect elapsed moves and increment.',
}
const shape = (properties, required = Object.keys(properties)) => ({
  type: 'object',
  additionalProperties: false,
  properties,
  required,
})
export const position = shape(
  {
    fen: { type: 'string', maxLength: 128, description: 'Legal six-field FEN, full move 11–56.' },
    cp: {
      type: 'integer',
      minimum: -400,
      maximum: 400,
      description:
        'Signed centipawns from White’s perspective even when Black moves. Supply an engine evaluation.',
    },
    whiteSeconds: numericClock,
    blackSeconds: numericClock,
    baseSeconds: { type: 'integer', enum: [900], default: 900 },
    increment: { type: 'integer', enum: [10], default: 10 },
  },
  Object.keys(sample),
)
const output = {
  whiteWin: probability('White wins the game'),
  draw: probability('The game is drawn'),
  blackWin: probability('Black wins the game'),
  whiteScore: probability('White expected score, whiteWin + draw / 2'),
  lossRisk: probability(
    'Chance the mover loses at least 80 cp on this move. Separate from game outcome.',
  ),
  turn: { type: 'string', enum: ['w', 'b'] },
  ply: { type: 'integer', minimum: 21, maximum: 112 },
  legal: { type: 'integer', minimum: 2 },
  captures: { type: 'integer', minimum: 0 },
  inCheck: { type: 'boolean' },
}
const metadata = {
  meta: shape(
    Object.fromEntries(
      Object.entries(meta).map(([name, value]) => [
        name,
        { type: typeof value === 'number' ? 'integer' : 'string', example: value },
      ]),
    ),
  ),
}
const json = (schema, example) => ({ 'application/json': { schema, ...(example ? { example } : {}) } })
const response = (description, name) => ({ description, content: json(reference(name)) })
function post(name, description, example) {
  return {
    post: {
      operationId: name,
      summary: description,
      requestBody: {
        required: true,
        content: json(reference(name === 'estimate' ? 'Position' : 'Batch'), example),
      },
      responses: {
        200: response(
          'Prediction in fractions from 0 to 1',
          name === 'estimate' ? 'Estimate' : 'Estimates',
        ),
        400: response('Invalid JSON', 'Error'),
        413: response('Request body exceeds 16 KiB', 'Error'),
        415: response('Expected application/json', 'Error'),
        422: response('Invalid input or position outside model scope', 'Error'),
        500: response('Service error', 'Error'),
      },
    },
  }
}
export function spec(origin) {
  return {
    openapi: '3.1.0',
    info: {
      title: 'Zeta Engine API',
      version,
      description:
        'GM rapid 15+10. Supply a position, White engine evaluation and both clocks. ' +
        credit +
        ' ' +
        meta.calibration,
      license: {
        name: 'Zeta Attribution License 1.0',
        url: 'https://github.com/ZetaStudioYazilim/ZetaEngine/blob/main/LICENSE',
      },
    },
    servers: [{ url: origin }],
    paths: {
      '/health': {
        get: { operationId: 'health', responses: { 200: response('Service status', 'Health') } },
      },
      '/v1/estimate': post('estimate', 'Estimate outcomes and immediate risk', sample),
      '/v1/batch': post(
        'batch',
        'Compare up to 16 positions in input order. The first invalid row rejects the batch.',
        pair,
      ),
    },
    components: {
      schemas: {
        Position: position,
        Batch: shape({
          positions: {
            type: 'array',
            minItems: 1,
            maxItems: maxPositions,
            items: reference('Position'),
          },
        }),
        Prediction: shape(output),
        Estimate: shape({ ...output, ...metadata }),
        Estimates: shape({
          results: {
            type: 'array',
            minItems: 1,
            maxItems: maxPositions,
            items: reference('Prediction'),
          },
          ...metadata,
        }),
        Health: shape({
          status: { type: 'string', enum: ['ok'] },
          version: { type: 'string' },
          modelVersion: { type: 'string' },
        }),
        Error: shape({
          error: shape(
            {
              code: { type: 'string' },
              message: { type: 'string' },
              index: { type: 'integer', minimum: 0, description: 'Zero-based invalid row in a batch.' },
            },
            ['code', 'message'],
          ),
        }),
      },
    },
  }
}
