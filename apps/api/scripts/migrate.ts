import * as dotenv from 'dotenv';
import { Pool } from 'pg';

dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  user: process.env.DB_USER ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'secret_password',
  database: process.env.DB_NAME ?? 'tournament_db',
});

async function migrate(): Promise<void> {
  try {
    await pool.query(`
      DO $$ BEGIN
        CREATE TYPE user_role AS ENUM ('admin', 'coach', 'fan');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;

      DO $$ BEGIN
        CREATE TYPE tournament_format AS ENUM ('knockout', 'league', 'hybrid');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;

      DO $$ BEGIN
        CREATE TYPE application_status AS ENUM ('pending', 'approved', 'rejected');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;

      DO $$ BEGIN
        CREATE TYPE match_status AS ENUM ('scheduled', 'in_progress', 'finished');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role user_role DEFAULT 'fan',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS tournaments (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        format tournament_format DEFAULT 'knockout',
        max_teams INT DEFAULT 8,
        start_date DATE,
        end_date DATE,
        created_by INT REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS teams (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        short_name VARCHAR(10) DEFAULT 'FC',
        city VARCHAR(100),
        primary_color VARCHAR(20) DEFAULT '#2563EB',
        description TEXT,
        coach_id INT REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS applications (
        id SERIAL PRIMARY KEY,
        tournament_id INT REFERENCES tournaments(id) ON DELETE CASCADE,
        team_id INT REFERENCES teams(id) ON DELETE CASCADE,
        status application_status DEFAULT 'pending',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(tournament_id, team_id)
      );

      CREATE TABLE IF NOT EXISTS matches (
        id SERIAL PRIMARY KEY,
        tournament_id INT REFERENCES tournaments(id) ON DELETE CASCADE,
        home_team_id INT REFERENCES teams(id) ON DELETE CASCADE,
        away_team_id INT REFERENCES teams(id) ON DELETE CASCADE,
        match_date TIMESTAMP WITH TIME ZONE,
        status match_status DEFAULT 'scheduled',
        home_score INT DEFAULT 0,
        away_score INT DEFAULT 0,
        stage VARCHAR(32),
        round INT,
        bracket_slot INT,
        next_match_id INT REFERENCES matches(id) ON DELETE SET NULL,
        next_match_slot VARCHAR(10),
        winner_team_id INT REFERENCES teams(id) ON DELETE SET NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Зворотна сумісність для раніше створених баз даних
    await pool.query(`
      ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS format tournament_format DEFAULT 'knockout';
      ALTER TABLE tournaments ADD COLUMN IF NOT EXISTS max_teams INT DEFAULT 8;
      ALTER TABLE teams ADD COLUMN IF NOT EXISTS short_name VARCHAR(10) DEFAULT 'FC';
      ALTER TABLE teams ADD COLUMN IF NOT EXISTS city VARCHAR(100);
      ALTER TABLE teams ADD COLUMN IF NOT EXISTS primary_color VARCHAR(20) DEFAULT '#2563EB';
      ALTER TABLE matches ADD COLUMN IF NOT EXISTS stage VARCHAR(32);
      ALTER TABLE matches ADD COLUMN IF NOT EXISTS round INT;
      ALTER TABLE matches ADD COLUMN IF NOT EXISTS bracket_slot INT;
      ALTER TABLE matches ADD COLUMN IF NOT EXISTS next_match_id INT REFERENCES matches(id) ON DELETE SET NULL;
      ALTER TABLE matches ADD COLUMN IF NOT EXISTS next_match_slot VARCHAR(10);
      ALTER TABLE matches ADD COLUMN IF NOT EXISTS winner_team_id INT REFERENCES teams(id) ON DELETE SET NULL;
    `);

    console.log('Міграція БД успішно завершена!');
  } finally {
    await pool.end();
  }
}

migrate().catch((err) => {
  console.error('Помилка міграції БД:', err);
  process.exit(1);
});
