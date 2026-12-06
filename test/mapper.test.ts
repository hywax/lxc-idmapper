import type { MapperMatch } from '../src'
import { describe, expect, it } from 'vitest'
import { mapper } from '../src'

describe('mapper', () => {
  it('should handle an empty array', () => {
    const matches: MapperMatch[] = []
    const result = {
      idMap: [],
      subId: [],
    }

    expect(mapper(matches)).toEqual(result)
  })

  it('should generation of a single match', () => {
    const matches = [
      { containerId: 1000, hostId: 1005 },
    ]
    const result = {
      idMap: [
        '0 100000 1000',
        '1000 1005 1',
        '1001 101001 64535',
      ],
      subId: [
        'root:1005:1',
      ],
    }

    expect(mapper(matches)).toEqual(result)
  })

  it('should generation of multiple comparisons', () => {
    const matches = [
      { containerId: 44, hostId: 44 },
      { containerId: 107, hostId: 104 },
    ]
    const result = {
      idMap: [
        '0 100000 44',
        '44 44 1',
        '45 100045 62',
        '107 104 1',
        '108 100108 65428',
      ],
      subId: [
        'root:44:1',
        'root:104:1',
      ],
    }

    expect(mapper(matches)).toEqual(result)
  })

  it('covers every container ID exactly once, including adjacent and separated custom mappings', () => {
    const matches = [
      { containerId: 44, hostId: 44 },
      { containerId: 45, hostId: 943 },
      { containerId: 106, hostId: 104 },
    ]
    const { idMap, subId } = mapper(matches)
    const ranges = idMap.map(row => row.split(' ').map(Number))

    expect(ranges).toContainEqual([46, 100046, 60])
    expect(subId).toEqual(['root:44:1', 'root:943:1', 'root:104:1'])

    let next = 0
    for (const [start, , count] of ranges) {
      expect(start).toBe(next)
      expect(count).toBeGreaterThan(0)
      next += count
    }
    expect(next).toBe(65536)
  })
})
