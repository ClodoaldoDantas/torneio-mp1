# Torneio MP1 · Futsal 3×3

Página estática do torneio de futsal do condomínio, construída com **Astro**, **Tailwind CSS v4** e **Content Collections** baseadas em arquivos JSON.

## Como rodar localmente

```bash
# Instalar dependências (caso ainda não tenha rodado)
pnpm install

# Servidor de desenvolvimento
pnpm dev

# Validação de tipos e schemas das Content Collections
pnpm check

# Testes unitários da classificação automática
pnpm test

# Resetar os arquivos JSON de src/data/ para o estado inicial
pnpm data:reset

# Verificação de lint (ESLint) e formatação (Prettier)
pnpm lint
pnpm format:check

# Corrigir problemas automáticos de lint e formatar o projeto
pnpm lint:fix
pnpm format

# Build estático (gera a pasta dist/)
pnpm build

# Pré-visualizar o build de produção
pnpm preview
```

O **Lefthook** executa `eslint --fix` e `prettier --write` automaticamente nos arquivos em stage durante o `git commit` (`pre-commit`). Se precisar reinstalar os hooks do Git manualmente, rode `pnpm prepare`.

## Como atualizar os dados no dia do torneio

Todos os dados do torneio ficam em 4 arquivos JSON dentro de `src/data/`, validados automaticamente pelo Astro (`src/content.config.ts`).

| Arquivo                    | O que controla                                                                                       |
| -------------------------- | ---------------------------------------------------------------------------------------------------- |
| `src/data/tournament.json` | Título, subtítulo, local, data, horário e `championTeamId` (opcional)                                |
| `src/data/teams.json`      | Os 6 times, grupos (`A` ou `B`), líderes e jogadores                                                 |
| `src/data/matches.json`    | Partidas de `grupo-a`, `grupo-b`, `semifinal` e `final` (também alimenta a classificação dos grupos) |
| `src/data/stats.json`      | Rankings manuais de `scorers` (Artilharia) e `assists` (Assistências)                                |

### Exemplos rápidos de edição

#### 1. Registrar o placar de um jogo (`src/data/matches.json`)

Mude `status` para `"encerrado"` e preencha `homeScore` e `awayScore`:

```json
{
  "id": "grupo-a-1",
  "stage": "grupo-a",
  "order": 1,
  "label": "Jogo 1",
  "status": "encerrado",
  "homeTeamId": "time-4",
  "awayTeamId": "time-5",
  "homeScore": 3,
  "awayScore": 1,
  "homePenalties": null,
  "awayPenalties": null
}
```

#### 2. Definir confrontos e pênaltis no mata-mata (`src/data/matches.json`)

Preencha `homeTeamId` e `awayTeamId` com os IDs dos times classificados (`"time-1"` a `"time-6"`). Em caso de empate decidido nos pênaltis, informe `homePenalties` e `awayPenalties`:

```json
{
  "id": "semi-1",
  "stage": "semifinal",
  "order": 1,
  "label": "Semifinal 1",
  "status": "encerrado",
  "homeTeamId": "time-4",
  "homePlaceholder": "1º Grupo A",
  "awayTeamId": "time-2",
  "awayPlaceholder": "2º Grupo B",
  "homeScore": 2,
  "awayScore": 2,
  "homePenalties": 3,
  "awayPenalties": 2
}
```

#### 3. Classificação automática dos grupos

A tabela de classificação dos **Grupos A e B** é calculada automaticamente a partir das partidas com `"status": "encerrado"` e placar preenchido em `src/data/matches.json`.

- **Pontuação**: Vitória = `3`, Empate = `1`, Derrota = `0`.
- **Critérios de desempate**: Pontos (`P`) → Vitórias (`V`) → Saldo de gols (`SG`) → Gols pró (`GP`) → Confronto direto (entre dois times empatados) → ordem em `src/data/teams.json`.
- Os dois primeiros colocados de cada grupo ficam destacados como classificados para a semifinal.

#### 4. Atualizar artilheiros e assistentes (`src/data/stats.json`)

Adicione entradas em `scorers.entries` e `assists.entries` usando o `teamId` correspondente (`"time-1"` a `"time-6"`). A página ordena automaticamente do maior para o menor `count`:

```json
{
  "scorers": {
    "title": "Artilharia",
    "unitSingular": "gol",
    "unitPlural": "gols",
    "entries": [
      { "player": "Vinicius", "teamId": "time-4", "count": 4 },
      { "player": "Caleb", "teamId": "time-1", "count": 3 }
    ]
  },
  "assists": {
    "title": "Assistências",
    "unitSingular": "assistência",
    "unitPlural": "assistências",
    "entries": [{ "player": "Neto", "teamId": "time-2", "count": 2 }]
  }
}
```

#### 5. Destacar o campeão (`src/data/tournament.json` ou `src/data/matches.json`)

Quando a partida `final` estiver com `"status": "encerrado"` e placar preenchido, o card de **Campeão do Torneio** aparece automaticamente na aba **Final**. Se preferir, também é possível informar `"championTeamId": "time-4"` diretamente em `src/data/tournament.json`.
