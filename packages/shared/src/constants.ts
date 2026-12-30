import type {
  ApplicationStatus,
  MatchStage,
  MatchStatus,
  TournamentFormat,
  UserRole,
} from './domain';

export const STAGE_LABELS_UK: Record<MatchStage, string> = {
  round_of_16: '1/8 фіналу',
  quarterfinal: '1/4 фіналу',
  semifinal: 'Півфінал',
  final: 'Фінал',
  third_place: 'Матч за 3-тє місце',
  group: 'Груповий етап',
};

export const FORMAT_LABELS_UK: Record<TournamentFormat, string> = {
  knockout: 'Плей-оф (сітка)',
  league: 'Ліга (таблиця)',
  hybrid: 'Групи + Плей-оф',
};

export const MATCH_STATUS_LABELS_UK: Record<MatchStatus, string> = {
  scheduled: 'Заплановано',
  in_progress: 'LIVE',
  finished: 'Завершено',
};

export const APPLICATION_STATUS_LABELS_UK: Record<ApplicationStatus, string> = {
  pending: 'Очікує розгляду',
  approved: 'Схвалено',
  rejected: 'Відхилено',
};

export const ROLE_LABELS_UK: Record<UserRole, string> = {
  admin: 'Адміністратор',
  coach: 'Тренер',
  fan: 'Уболівальник',
};
