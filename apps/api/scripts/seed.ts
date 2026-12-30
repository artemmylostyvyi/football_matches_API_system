import * as dotenv from 'dotenv';
import * as bcrypt from 'bcryptjs';
import { Pool } from 'pg';

dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  user: process.env.DB_USER ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'secret_password',
  database: process.env.DB_NAME ?? 'tournament_db',
});

async function getOrCreateUser(email: string, password: string, role: string): Promise<number> {
  const existing = await pool.query<{ id: number }>('SELECT id FROM users WHERE email = $1', [
    email,
  ]);
  if (existing.rows[0]) return existing.rows[0].id;

  const hash = await bcrypt.hash(password, 10);
  const created = await pool.query<{ id: number }>(
    'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id',
    [email, hash, role],
  );
  return created.rows[0].id;
}

async function getOrCreateTeam(
  name: string,
  shortName: string,
  city: string,
  color: string,
  description: string,
  coachId: number,
): Promise<number> {
  const existing = await pool.query<{ id: number }>('SELECT id FROM teams WHERE name = $1', [name]);
  if (existing.rows[0]) return existing.rows[0].id;

  const created = await pool.query<{ id: number }>(
    `INSERT INTO teams (name, short_name, city, primary_color, description, coach_id)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id`,
    [name, shortName, city, color, description, coachId],
  );
  return created.rows[0].id;
}

async function seed(): Promise<void> {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed не можна запускати у production.');
  }

  try {
    const adminId = await getOrCreateUser('admin@example.com', 'admin123', 'admin');
    const coachId = await getOrCreateUser('coach@example.com', 'coach123', 'coach');
    await getOrCreateUser('fan@example.com', 'fan123', 'fan');

    const teamsData = [
      ['Динамо Київ', 'DYN', 'Київ', '#1D4ED8', 'Найтитулованіший клуб України', coachId],
      ['Шахтар Донецьк', 'SHK', 'Донецьк', '#EA580C', 'Технічний комбінаційний футбол', coachId],
      ['Полісся Житомир', 'POL', 'Житомир', '#15803D', 'Амбітна команда з потужною фізикою', coachId],
      ['Кривбас', 'KRV', 'Кривий Ріг', '#DC2626', 'Агресивний стиль гри', adminId],
      ['Карпати Львів', 'KAR', 'Львів', '#059669', 'Легендарний клуб Заходу України', coachId],
      ['Зоря Луганськ', 'ZOR', 'Луганськ', '#334155', 'Дисциплінована гра на контратаках', adminId],
      ['Олександрія', 'OLX', 'Олександрія', '#CA8A04', 'Злагоджений командний футбол', coachId],
      ['Рух Львів', 'RUK', 'Львів', '#D97706', 'Молодий склад із вихованців академії', coachId],
    ] as const;

    const teamIds: number[] = [];
    for (const t of teamsData) {
      teamIds.push(await getOrCreateTeam(t[0], t[1], t[2], t[3], t[4], t[5]));
    }

    const existingCup = await pool.query<{ id: number }>(
      'SELECT id FROM tournaments WHERE name = $1',
      ['Кубок України 2026'],
    );
    let cupId = existingCup.rows[0]?.id;
    if (!cupId) {
      const res = await pool.query<{ id: number }>(
        `INSERT INTO tournaments (name, description, format, max_teams, start_date, end_date, created_by)
         VALUES ($1, $2, 'knockout', 8, '2026-04-10', '2026-05-30', $3)
         RETURNING id`,
        ['Кубок України 2026', 'Головний кубковий турнір на вибування серед 8 клубів.', adminId],
      );
      cupId = res.rows[0].id;
    }

    for (const teamId of teamIds) {
      await pool.query(
        `INSERT INTO applications (tournament_id, team_id, status)
         VALUES ($1, $2, 'approved')
         ON CONFLICT (tournament_id, team_id) DO NOTHING`,
        [cupId, teamId],
      );
    }

    console.log('Seed БД успішно завершено!');
    console.log('Демо-акаунти: admin@example.com/admin123 | coach@example.com/coach123 | fan@example.com/fan123');
  } finally {
    await pool.end();
  }
}

seed().catch((err) => {
  console.error('Помилка seed БД:', err);
  process.exit(1);
});
