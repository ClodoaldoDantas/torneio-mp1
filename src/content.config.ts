import { defineCollection } from 'astro:content'
import { file } from 'astro/loaders'
import { z } from 'astro/zod'

const tournament = defineCollection({
  loader: file('src/data/tournament.json'),
  schema: z.object({
    name: z.string(),
    subtitle: z.string(),
    location: z.string(),
    date: z.string(),
    time: z.string().optional(),
    championTeamId: z.string().nullable().optional(),
  }),
})

const teams = defineCollection({
  loader: file('src/data/teams.json'),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    group: z.enum(['A', 'B']),
    leader: z.string(),
    players: z.array(
      z.object({
        name: z.string(),
        isLeader: z.boolean().optional().default(false),
      })
    ),
  }),
})

const matches = defineCollection({
  loader: file('src/data/matches.json'),
  schema: z.object({
    id: z.string(),
    stage: z.enum(['grupo-a', 'grupo-b', 'semifinal', 'final']),
    order: z.number().int().positive(),
    label: z.string().optional(),
    status: z.enum(['agendado', 'encerrado']),
    homeTeamId: z.string().nullable().optional(),
    awayTeamId: z.string().nullable().optional(),
    homePlaceholder: z.string().optional(),
    awayPlaceholder: z.string().optional(),
    homeScore: z.number().int().nonnegative().nullable().optional(),
    awayScore: z.number().int().nonnegative().nullable().optional(),
    homePenalties: z.number().int().nonnegative().nullable().optional(),
    awayPenalties: z.number().int().nonnegative().nullable().optional(),
  }),
})

const stats = defineCollection({
  loader: file('src/data/stats.json'),
  schema: z.object({
    title: z.string(),
    unitSingular: z.string(),
    unitPlural: z.string(),
    entries: z.array(
      z.object({
        player: z.string(),
        teamId: z.string(),
        count: z.number().int().nonnegative(),
      })
    ),
  }),
})

export const collections = {
  tournament,
  teams,
  matches,
  stats,
}
