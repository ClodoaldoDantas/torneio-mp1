export type GroupKey = 'A' | 'B'

export interface TeamInput {
  id: string
  group: GroupKey
}

export interface MatchInput {
  stage: 'grupo-a' | 'grupo-b' | 'semifinal' | 'final'
  status: 'agendado' | 'encerrado'
  homeTeamId?: string | null
  awayTeamId?: string | null
  homeScore?: number | null
  awayScore?: number | null
}

export interface StandingRow {
  group: GroupKey
  teamId: string
  position: number
  points: number
  played: number
  wins: number
  draws: number
  losses: number
  goalsFor: number
  goalsAgainst: number
  goalDifference: number
}

interface MutableTeamStats {
  group: GroupKey
  teamId: string
  points: number
  played: number
  wins: number
  draws: number
  losses: number
  goalsFor: number
  goalsAgainst: number
  goalDifference: number
}

interface FinishedGroupMatch {
  homeTeamId: string
  awayTeamId: string
  homeScore: number
  awayScore: number
}

function hasSamePrimaryMetrics(a: MutableTeamStats, b: MutableTeamStats): boolean {
  return (
    a.points === b.points &&
    a.wins === b.wins &&
    a.goalDifference === b.goalDifference &&
    a.goalsFor === b.goalsFor
  )
}

function getHeadToHeadPoints(
  teamAId: string,
  teamBId: string,
  matches: readonly FinishedGroupMatch[]
): { h2hA: number; h2hB: number } {
  let h2hA = 0
  let h2hB = 0

  for (const match of matches) {
    const isDirectMatch =
      (match.homeTeamId === teamAId && match.awayTeamId === teamBId) ||
      (match.homeTeamId === teamBId && match.awayTeamId === teamAId)

    if (!isDirectMatch) continue

    const scoreA = match.homeTeamId === teamAId ? match.homeScore : match.awayScore
    const scoreB = match.homeTeamId === teamBId ? match.homeScore : match.awayScore

    if (scoreA > scoreB) {
      h2hA += 3
    } else if (scoreB > scoreA) {
      h2hB += 3
    } else {
      h2hA += 1
      h2hB += 1
    }
  }

  return { h2hA, h2hB }
}

/**
 * Calculates group standings from finished group-stage matches using
 * 3/1/0 points and tie-breakers: P -> V -> SG -> GP -> head-to-head -> teams order.
 */
export function calculateGroupStandings(
  group: GroupKey,
  teams: readonly TeamInput[],
  matches: readonly MatchInput[]
): StandingRow[] {
  const groupTeams = teams.filter((team) => team.group === group)
  const teamOrder = new Map<string, number>()
  const statsByTeam = new Map<string, MutableTeamStats>()

  groupTeams.forEach((team, index) => {
    teamOrder.set(team.id, index)
    statsByTeam.set(team.id, {
      group,
      teamId: team.id,
      points: 0,
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
    })
  })

  const expectedStage = group === 'A' ? 'grupo-a' : 'grupo-b'
  const finishedGroupMatches: FinishedGroupMatch[] = []

  for (const match of matches) {
    if (match.stage !== expectedStage || match.status !== 'encerrado') continue
    if (!match.homeTeamId || !match.awayTeamId) continue
    if (match.homeTeamId === match.awayTeamId) continue
    if (typeof match.homeScore !== 'number' || typeof match.awayScore !== 'number') {
      continue
    }

    const homeStats = statsByTeam.get(match.homeTeamId)
    const awayStats = statsByTeam.get(match.awayTeamId)
    if (!homeStats || !awayStats) continue

    finishedGroupMatches.push({
      homeTeamId: match.homeTeamId,
      awayTeamId: match.awayTeamId,
      homeScore: match.homeScore,
      awayScore: match.awayScore,
    })

    homeStats.played += 1
    awayStats.played += 1
    homeStats.goalsFor += match.homeScore
    homeStats.goalsAgainst += match.awayScore
    awayStats.goalsFor += match.awayScore
    awayStats.goalsAgainst += match.homeScore

    if (match.homeScore > match.awayScore) {
      homeStats.wins += 1
      homeStats.points += 3
      awayStats.losses += 1
    } else if (match.awayScore > match.homeScore) {
      awayStats.wins += 1
      awayStats.points += 3
      homeStats.losses += 1
    } else {
      homeStats.draws += 1
      awayStats.draws += 1
      homeStats.points += 1
      awayStats.points += 1
    }
  }

  const rows = Array.from(statsByTeam.values()).map((row) => ({
    ...row,
    goalDifference: row.goalsFor - row.goalsAgainst,
  }))

  rows.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points
    if (b.wins !== a.wins) return b.wins - a.wins
    if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference
    if (b.goalsFor !== a.goalsFor) return b.goalsFor - a.goalsFor
    return (teamOrder.get(a.teamId) ?? 0) - (teamOrder.get(b.teamId) ?? 0)
  })

  // Resolve 2-team ties using head-to-head points; 3+ team ties keep teams.json order.
  let i = 0
  while (i < rows.length) {
    let j = i + 1
    while (j < rows.length && hasSamePrimaryMetrics(rows[i], rows[j])) {
      j += 1
    }

    if (j - i === 2) {
      const { h2hA, h2hB } = getHeadToHeadPoints(
        rows[i].teamId,
        rows[i + 1].teamId,
        finishedGroupMatches
      )
      if (h2hB > h2hA) {
        const temp = rows[i]
        rows[i] = rows[i + 1]
        rows[i + 1] = temp
      }
    }

    i = j
  }

  return rows.map((row, index) => ({
    ...row,
    position: index + 1,
  }))
}
