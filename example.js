import { estimate, credit } from './zeta.js'
console.log(credit)
console.log(
  estimate({
    fen: '8/p6p/r1bn1kp1/2p1p3/2P3PP/N2P1P2/R2K4/3B4 b - - 0 49',
    cp: -192,
    whiteSeconds: 14,
    blackSeconds: 21,
  }),
)
