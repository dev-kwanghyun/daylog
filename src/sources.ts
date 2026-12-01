import type { ActivitySource } from '@shared/types'

export interface SourceMeta {
  source: ActivitySource
  label: string
  title: string
  color: string
  icon: string[]
}

export const SOURCES: SourceMeta[] = [
  {
    source: 'claude-code',
    label: 'Claude',
    title: 'Claude Code 대화',
    color: 'var(--dl-claude)',
    icon: ['.######.', '########', '##.##.##', '########', '.######.', '..##....', '.##.....', '........'],
  },
  {
    source: 'git',
    label: 'git',
    title: 'git 커밋',
    color: 'var(--dl-git)',
    icon: ['.##..##.', '.##..##.', '.##...#.', '.##..##.', '.##.##..', '.####...', '.##.....', '.##.....'],
  },
  {
    source: 'chrome',
    label: 'Chrome',
    title: 'Chrome 검색·방문',
    color: 'var(--dl-chrome)',
    icon: ['.####...', '##..##..', '#....#..', '#....#..', '##..##..', '.#####..', '....###.', '.....###'],
  },
  {
    source: 'terminal',
    label: '터미널',
    title: '터미널 명령',
    color: 'var(--dl-terminal)',
    icon: ['........', '##......', '.##.....', '..##....', '.##.....', '##......', '....####', '........'],
  },
]
