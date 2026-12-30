import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/http-exception.filter';
import { MemoryStoreService } from '../src/database/memory-store.service';

describe('PitchPulse API (e2e)', () => {
  let app: INestApplication;
  let store: MemoryStoreService;
  let adminToken: string;
  let coachToken: string;
  let fanToken: string;

  beforeAll(async () => {
    process.env.DATA_MODE = 'memory';

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true, forbidNonWhitelisted: true }),
    );
    app.useGlobalFilters(new AllExceptionsFilter());
    await app.init();

    store = app.get(MemoryStoreService);
  });

  beforeEach(async () => {
    store.reset();

    const adminLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'admin@example.com', password: 'admin123' })
      .expect(200);
    adminToken = adminLogin.body.data.token;

    const coachLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'coach@example.com', password: 'coach123' })
      .expect(200);
    coachToken = coachLogin.body.data.token;

    const fanLogin = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'fan@example.com', password: 'fan123' })
      .expect(200);
    fanToken = fanLogin.body.data.token;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/health returns healthy memory storage status', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.storage).toBe('memory');
  });

  it('enforces JWT auth and RBAC across protected endpoints', async () => {
    // Без токена -> 401
    await request(app.getHttpServer()).get('/api/v1/auth/me').expect(401);

    // З токеном -> профіль
    const me = await request(app.getHttpServer())
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(me.body.data.email).toBe('admin@example.com');

    // Fan не може створювати турнір -> 403
    await request(app.getHttpServer())
      .post('/api/v1/tournaments')
      .set('Authorization', `Bearer ${fanToken}`)
      .send({ name: 'Недозволений турнір' })
      .expect(403);
  });

  it('runs complete knockout tournament lifecycle: applications -> bracket generation -> winner progression -> champion', async () => {
    // 1. Admin створює новий турнір
    const createdTour = await request(app.getHttpServer())
      .post('/api/v1/tournaments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Весняний Плей-оф E2E',
        format: 'knockout',
        max_teams: 4,
      })
      .expect(201);

    const tournamentId: number = createdTour.body.data.id;

    // 2. Coach подає заявки для 4 команд + перевірка дубліката (409)
    const appIds: number[] = [];
    for (const teamId of [1, 2, 3, 4]) {
      const appRes = await request(app.getHttpServer())
        .post('/api/v1/applications')
        .set('Authorization', `Bearer ${coachToken}`)
        .send({ tournament_id: tournamentId, team_id: teamId })
        .expect(201);
      appIds.push(appRes.body.data.id);
    }

    await request(app.getHttpServer())
      .post('/api/v1/applications')
      .set('Authorization', `Bearer ${coachToken}`)
      .send({ tournament_id: tournamentId, team_id: 1 })
      .expect(409);

    // 3. Admin схвалює всі 4 заявки
    for (const appId of appIds) {
      await request(app.getHttpServer())
        .patch(`/api/v1/applications/${appId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'approved' })
        .expect(200);
    }

    // 4. Admin генерує турнірну сітку
    const bracketRes = await request(app.getHttpServer())
      .post(`/api/v1/tournaments/${tournamentId}/bracket/generate`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({})
      .expect(201);

    expect(bracketRes.body.data.rounds).toHaveLength(2); // Semifinal + Final
    const [sf1, sf2] = bracketRes.body.data.rounds[0].matches;
    const [finalMatch] = bracketRes.body.data.rounds[1].matches;

    // 5. Завершуємо півфінал #1 перемогою господарів (3:1)
    const sf1Update = await request(app.getHttpServer())
      .patch(`/api/v1/matches/${sf1.id}/result`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ home_score: 3, away_score: 1, status: 'finished' })
      .expect(200);
    expect(sf1Update.body.advanced_to_match_id).toBe(finalMatch.id);

    // 6. Нічия в плей-оф без winner_team_id повертає 400
    await request(app.getHttpServer())
      .patch(`/api/v1/matches/${sf2.id}/result`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ home_score: 1, away_score: 1, status: 'finished' })
      .expect(400);

    // 7. Завершуємо півфінал #2 по пенальті на користь гостей
    await request(app.getHttpServer())
      .patch(`/api/v1/matches/${sf2.id}/result`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        home_score: 1,
        away_score: 1,
        status: 'finished',
        winner_team_id: sf2.away_team_id,
      })
      .expect(200);

    // 8. Перевіряємо, що обидва переможці автоматично потрапили до фіналу
    const midBracket = await request(app.getHttpServer())
      .get(`/api/v1/tournaments/${tournamentId}/bracket`)
      .expect(200);
    const updatedFinal = midBracket.body.data.rounds[1].matches[0];
    expect(updatedFinal.home_team_id).toBe(sf1.home_team_id);
    expect(updatedFinal.away_team_id).toBe(sf2.away_team_id);

    // 9. Завершуємо фінал і перевіряємо коронацію чемпіона!
    await request(app.getHttpServer())
      .patch(`/api/v1/matches/${finalMatch.id}/result`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ home_score: 2, away_score: 0, status: 'finished' })
      .expect(200);

    const finalBracket = await request(app.getHttpServer())
      .get(`/api/v1/tournaments/${tournamentId}/bracket`)
      .expect(200);
    expect(finalBracket.body.data.champion.id).toBe(sf1.home_team_id);
    expect(finalBracket.body.data.completed_matches).toBe(3);
  });

  it('GET /api/v1/tournaments/2/standings returns sorted league table', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/tournaments/2/standings')
      .expect(200);

    expect(res.body.data.length).toBe(6);
    expect(res.body.data[0].position).toBe(1);
    expect(res.body.data[0].points).toBeGreaterThanOrEqual(res.body.data[1].points);
  });
});
