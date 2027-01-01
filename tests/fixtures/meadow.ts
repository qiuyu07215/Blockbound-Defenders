import type { Replay } from '../../src/core/state'

// Recorded with 02073ca. Keep the original starting equipment and seed even
// when a new profile's defaults change.
export const meadowV2: Replay = {
  config: {
    level: 'meadow',
    hard: false,
    hero: 'knight',
    gear: 'swift',
    rank: 1,
    seed: 458,
    training: [0, 0, 0, 0],
    tech: {},
    loadout: ['bow', 'forge', 'rune', 'frost', 'red'],
  },
  events: [
    {
      tick: 0,
      command: {
        op: 'build',
        pad: 1,
        key: 'forge',
      },
    },
    {
      tick: 0,
      command: {
        op: 'build',
        pad: 2,
        key: 'rune',
      },
    },
    {
      tick: 0,
      command: {
        op: 'wave',
      },
    },
    {
      tick: 670,
      command: {
        op: 'upgrade',
        pad: 2,
      },
    },
  ],
  end: 3384,
  result: 'win',
  version: 2,
}
