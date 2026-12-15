import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { calculateGroupStandings, type MatchInput, type TeamInput } from '../src/lib/standings.ts'

const groupATeams: TeamInput[] = [
  { id: 'time-4', group: 'A' },
  { id: 'time-5', group: 'A' },
  { id: 'time-6', group: 'A' },
]

describe('calculateGroupStandings', () => {
  it('returns zeroed stats in teams.json order when all matches are agendado', () => {
    const matches: MatchInput[] = [
      {
        stage: 'grupo-a',
        status: 'agendado',
        homeTeamId: 'time-4',
        awayTeamId: 'time-5',
        homeScore: null,
        awayScore: null,
      },
      {
        stage: 'grupo-a',
        status: 'agendado',
        homeTeamId: 'time-5',
        awayTeamId: 'time-6',
        homeScore: null,
        awayScore: null,
      },
    ]

    const result = calculateGroupStandings('A', groupATeams, matches)

    assert.deepEqual(result, [
      {
        group: 'A',
        teamId: 'time-4',
        position: 1,
        points: 0,
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
      },
      {
        group: 'A',
        teamId: 'time-5',
        position: 2,
        points: 0,
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
      },
      {
        group: 'A',
        teamId: 'time-6',
        position: 3,
        points: 0,
        played: 0,
        wins: 0,
        draws: 0,
        losses: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        goalDifference: 0,
      },
    ])
  })

  it('accumulates points (3/1/0), J, V, E, D, SG, and GP accurately', () => {
    const matches: MatchInput[] = [
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 'time-4',
        awayTeamId: 'time-5',
        homeScore: 3,
        awayScore: 1,
      },
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 'time-5',
        awayTeamId: 'time-6',
        homeScore: 2,
        awayScore: 2,
      },
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 'time-4',
        awayTeamId: 'time-6',
        homeScore: 0,
        awayScore: 1,
      },
    ]

    const result = calculateGroupStandings('A', groupATeams, matches)

    assert.equal(result[0].teamId, 'time-6')
    assert.deepEqual(result[0], {
      group: 'A',
      teamId: 'time-6',
      position: 1,
      points: 4,
      played: 2,
      wins: 1,
      draws: 1,
      losses: 0,
      goalsFor: 3,
      goalsAgainst: 2,
      goalDifference: 1,
    })

    assert.equal(result[1].teamId, 'time-4')
    assert.deepEqual(result[1], {
      group: 'A',
      teamId: 'time-4',
      position: 2,
      points: 3,
      played: 2,
      wins: 1,
      draws: 0,
      losses: 1,
      goalsFor: 3,
      goalsAgainst: 2,
      goalDifference: 1,
    })

    assert.equal(result[2].teamId, 'time-5')
    assert.deepEqual(result[2], {
      group: 'A',
      teamId: 'time-5',
      position: 3,
      points: 1,
      played: 2,
      wins: 0,
      draws: 1,
      losses: 1,
      goalsFor: 3,
      goalsAgainst: 5,
      goalDifference: -2,
    })
  })

  it('breaks points tie by wins (V)', () => {
    const teams: TeamInput[] = [
      { id: 't1', group: 'A' },
      { id: 't2', group: 'A' },
      { id: 't3', group: 'A' },
      { id: 't4', group: 'A' },
      { id: 't5', group: 'A' },
    ]
    const matches: MatchInput[] = [
      // t1: 3 draws = 3 pts, 0 wins, SG 0, GP 3
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 't1',
        awayTeamId: 't3',
        homeScore: 1,
        awayScore: 1,
      },
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 't1',
        awayTeamId: 't4',
        homeScore: 1,
        awayScore: 1,
      },
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 't1',
        awayTeamId: 't5',
        homeScore: 1,
        awayScore: 1,
      },
      // t2: 1 win, 2 losses = 3 pts, 1 win, SG 0, GP 2
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 't2',
        awayTeamId: 't3',
        homeScore: 2,
        awayScore: 0,
      },
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 't2',
        awayTeamId: 't4',
        homeScore: 0,
        awayScore: 1,
      },
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 't2',
        awayTeamId: 't5',
        homeScore: 0,
        awayScore: 1,
      },
    ]

    const result = calculateGroupStandings('A', teams, matches)
    const posT2 = result.find((r) => r.teamId === 't2')!.position
    const posT1 = result.find((r) => r.teamId === 't1')!.position

    assert.ok(posT2 < posT1, 'team with more wins should rank higher when points are tied')
  })

  it('breaks points and wins tie by goal difference (SG)', () => {
    const matches: MatchInput[] = [
      // time-4 beats time-6 by 1-0 -> 3 pts, 1V, SG +1
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 'time-4',
        awayTeamId: 'time-6',
        homeScore: 1,
        awayScore: 0,
      },
      // time-5 beats time-6 by 3-0 -> 3 pts, 1V, SG +3
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 'time-5',
        awayTeamId: 'time-6',
        homeScore: 3,
        awayScore: 0,
      },
    ]

    const result = calculateGroupStandings('A', groupATeams, matches)
    assert.deepEqual(
      result.map((r) => r.teamId),
      ['time-5', 'time-4', 'time-6']
    )
  })

  it('breaks points, wins, and SG tie by goals for (GP)', () => {
    const matches: MatchInput[] = [
      // time-4 beats time-6 by 2-1 -> 3 pts, 1V, SG +1, GP 2
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 'time-4',
        awayTeamId: 'time-6',
        homeScore: 2,
        awayScore: 1,
      },
      // time-5 beats time-6 by 4-3 -> 3 pts, 1V, SG +1, GP 4
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 'time-5',
        awayTeamId: 'time-6',
        homeScore: 4,
        awayScore: 3,
      },
    ]

    const result = calculateGroupStandings('A', groupATeams, matches)
    assert.deepEqual(
      result.map((r) => r.teamId),
      ['time-5', 'time-4', 'time-6']
    )
  })

  it('breaks P, V, SG, and GP tie by head-to-head (confronto direto)', () => {
    const teams: TeamInput[] = [
      { id: 't1', group: 'A' },
      { id: 't2', group: 'A' },
      { id: 't3', group: 'A' },
      { id: 't4', group: 'A' },
    ]
    // t1 and t2 end with identical P=3, V=1, SG=0, GP=3, and t2 beat t1
    const matches: MatchInput[] = [
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 't2',
        awayTeamId: 't1',
        homeScore: 2,
        awayScore: 1,
      },
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 't1',
        awayTeamId: 't3',
        homeScore: 2,
        awayScore: 1,
      },
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 't4',
        awayTeamId: 't2',
        homeScore: 2,
        awayScore: 1,
      },
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 't3',
        awayTeamId: 't4',
        homeScore: 3,
        awayScore: 0,
      },
    ]

    const result = calculateGroupStandings('A', teams, matches)
    assert.deepEqual(
      result.map((r) => r.teamId),
      ['t3', 't2', 't1', 't4']
    )
  })

  it('falls back to teams.json order on a 3-way tie across all metrics', () => {
    const matches: MatchInput[] = [
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 'time-4',
        awayTeamId: 'time-5',
        homeScore: 1,
        awayScore: 1,
      },
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 'time-5',
        awayTeamId: 'time-6',
        homeScore: 1,
        awayScore: 1,
      },
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 'time-4',
        awayTeamId: 'time-6',
        homeScore: 1,
        awayScore: 1,
      },
    ]

    const result = calculateGroupStandings('A', groupATeams, matches)
    assert.deepEqual(
      result.map((r) => r.teamId),
      ['time-4', 'time-5', 'time-6']
    )
    assert.deepEqual(
      result.map((r) => r.position),
      [1, 2, 3]
    )
  })

  it('ignores other stages, agendado matches, and matches with null scores', () => {
    const matches: MatchInput[] = [
      {
        stage: 'grupo-b',
        status: 'encerrado',
        homeTeamId: 'time-4',
        awayTeamId: 'time-5',
        homeScore: 9,
        awayScore: 0,
      },
      {
        stage: 'semifinal',
        status: 'encerrado',
        homeTeamId: 'time-4',
        awayTeamId: 'time-6',
        homeScore: 5,
        awayScore: 0,
      },
      {
        stage: 'final',
        status: 'encerrado',
        homeTeamId: 'time-5',
        awayTeamId: 'time-6',
        homeScore: 4,
        awayScore: 0,
      },
      {
        stage: 'grupo-a',
        status: 'agendado',
        homeTeamId: 'time-4',
        awayTeamId: 'time-5',
        homeScore: 2,
        awayScore: 0,
      },
      {
        stage: 'grupo-a',
        status: 'encerrado',
        homeTeamId: 'time-5',
        awayTeamId: 'time-6',
        homeScore: null,
        awayScore: 1,
      },
    ]

    const result = calculateGroupStandings('A', groupATeams, matches)
    assert.ok(result.every((r) => r.played === 0 && r.points === 0))
  })
})
