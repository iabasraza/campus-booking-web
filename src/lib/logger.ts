// Server only: one JSON object per line on stdout.
import pino from 'pino'

export const logger = pino({ base: undefined, timestamp: pino.stdTimeFunctions.isoTime })
