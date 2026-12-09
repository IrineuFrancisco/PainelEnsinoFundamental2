import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import initSqlJs from 'sql.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3006);
const HOST = process.env.HOST || '127.0.0.1';
const DATA_DIR = process.env.AULAS_DATA_DIR || path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'aulas_fund2.db');
const NOTICIAS_CACHE_PATH = path.join(DATA_DIR, 'noticias_cache.json');
const NOTICIAS_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutos

let db = null;
let noticiasMemoryCache = { updatedAt: 0, data: [] };

function decodeHtmlEntities(str = '') {
  return String(str || '')
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function readNoticiasDiskCache() {
  try {
    if (!fs.existsSync(NOTICIAS_CACHE_PATH)) return [];
    const parsed = JSON.parse(fs.readFileSync(NOTICIAS_CACHE_PATH, 'utf-8'));
    return Array.isArray(parsed?.data) ? parsed.data : [];
  } catch {
    return [];
  }
}

function writeNoticiasDiskCache(list) {
  try {
    ensureDataDir();
    fs.writeFileSync(
      NOTICIAS_CACHE_PATH,
      JSON.stringify({ updatedAt: new Date().toISOString(), data: list }, null, 2),
      'utf-8'
    );
  } catch {
    // ignore disk cache errors
  }
}

async function fetchNoticiasCHC() {
  const now = Date.now();
  if (
    noticiasMemoryCache.data.length > 0 &&
    now - noticiasMemoryCache.updatedAt < NOTICIAS_CACHE_TTL_MS
  ) {
    return {
      success: true,
      source: 'cache-memory',
      updatedAt: new Date(noticiasMemoryCache.updatedAt).toISOString(),
      data: noticiasMemoryCache.data
    };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(
      'https://chc.org.br/wp-json/wp/v2/artigo?per_page=10&_embed=wp:featuredmedia',
      {
        headers: { 'User-Agent': 'PainelSESI/1.0' },
        signal: controller.signal
      }
    );
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status} ao consultar CHC`);
    }

    const raw = await res.json();
    const list = (Array.isArray(raw) ? raw : [])
      .map((item) => {
        const media = item?._embedded?.['wp:featuredmedia']?.[0];
        const rawImg =
          media?.media_details?.sizes?.medium_large?.source_url ||
          media?.media_details?.sizes?.large?.source_url ||
          media?.source_url ||
          media?.media_details?.sizes?.medium?.source_url ||
          item?.yoast_head_json?.og_image?.[0]?.url ||
          null;
        return {
          id: `chc-${item.id}`,
          titulo: decodeHtmlEntities(item?.title?.rendered || ''),
          imagem: rawImg ? `/api/noticia-img?url=${encodeURIComponent(rawImg)}` : null,
          fonte: 'CHC',
          link: item?.link || 'https://chc.org.br/',
          data: item?.date || null
        };
      })
      .filter((item) => item.titulo.length > 0);

    if (list.length > 0) {
      noticiasMemoryCache = { updatedAt: now, data: list };
      writeNoticiasDiskCache(list);
      return {
        success: true,
        source: 'chc',
        updatedAt: new Date(now).toISOString(),
        data: list
      };
    }
  } catch (err) {
    console.warn('[Noticias CHC] Falha ao buscar online, usando cache local:', err?.message || err);
  }

  const diskData = noticiasMemoryCache.data.length > 0 ? noticiasMemoryCache.data : readNoticiasDiskCache();
  return {
    success: diskData.length > 0,
    source: 'cache-disk',
    updatedAt: null,
    data: diskData
  };
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function persistDatabase() {
  ensureDataDir();
  const binary = Buffer.from(db.export());
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, binary);
  fs.renameSync(tmpPath, DB_PATH);
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    return rows;
  } finally {
    stmt.free();
  }
}

function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

const VALID_DIAS_SEMANA = ['segunda', 'terca', 'quarta', 'quinta', 'sexta'];

function normalizeSala(value) {
  const str = String(value || '').trim().toLowerCase();
  if (str === '5' || str.includes('5')) return '5';
  if (str === '4' || str.includes('4')) return '4';
  return '3';
}

function normalizeDiaSemana(value) {
  const str = String(value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  if (str.startsWith('seg')) return 'segunda';
  if (str.startsWith('ter')) return 'terca';
  if (str.startsWith('qua')) return 'quarta';
  if (str.startsWith('qui')) return 'quinta';
  if (str.startsWith('sex')) return 'sexta';
  return 'segunda';
}

function formatAulaRow(row) {
  if (!row) return null;
  return {
    id: Number(row.id),
    sala: normalizeSala(row.sala),
    dia_semana: normalizeDiaSemana(row.dia_semana),
    periodo: row.periodo === 'tarde' ? 'tarde' : 'manha',
    ordem: Number(row.ordem) || 1,
    materia: String(row.materia || 'portugues'),
    disciplina: String(row.disciplina || ''),
    horario: String(row.horario || ''),
    cor: String(row.cor || 'pink'),
    ativo: Boolean(row.ativo),
    created_at: row.created_at || null,
    updated_at: row.updated_at || null
  };
}

async function initDatabase() {
  const SQL = await initSqlJs();
  ensureDataDir();

  const dbExisted = fs.existsSync(DB_PATH);
  if (dbExisted) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS aulas_periodo (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sala TEXT NOT NULL DEFAULT '3',
      dia_semana TEXT NOT NULL DEFAULT 'segunda',
      periodo TEXT NOT NULL CHECK (periodo IN ('manha', 'tarde')),
      ordem INTEGER NOT NULL DEFAULT 1,
      materia TEXT NOT NULL,
      disciplina TEXT NOT NULL,
      horario TEXT NOT NULL,
      cor TEXT NOT NULL DEFAULT 'cyan',
      ativo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Migrações automáticas caso o aulas.db já existisse sem 'sala' ou 'dia_semana'
  let columns = queryAll('PRAGMA table_info(aulas_periodo)');
  const hasSalaCol = columns.some((c) => c.name === 'sala');
  if (!hasSalaCol) {
    db.run("ALTER TABLE aulas_periodo ADD COLUMN sala TEXT NOT NULL DEFAULT '1'");
    columns = queryAll('PRAGMA table_info(aulas_periodo)');
    persistDatabase();
  }

  const hasDiaSemanaCol = columns.some((c) => c.name === 'dia_semana');
  if (!hasDiaSemanaCol) {
    db.run("ALTER TABLE aulas_periodo ADD COLUMN dia_semana TEXT NOT NULL DEFAULT 'segunda'");
    // Replica as aulas já existentes (marcadas como 'segunda') para terça a sexta,
    // evitando que o painel fique vazio nos demais dias logo após a atualização.
    const existingRows = queryAll("SELECT * FROM aulas_periodo WHERE dia_semana = 'segunda'");
    for (const dia of ['terca', 'quarta', 'quinta', 'sexta']) {
      for (const row of existingRows) {
        db.run(
          `INSERT INTO aulas_periodo (sala, dia_semana, periodo, ordem, materia, disciplina, horario, cor, ativo, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            row.sala,
            dia,
            row.periodo,
            row.ordem,
            row.materia,
            row.disciplina,
            row.horario,
            row.cor,
            row.ativo,
            row.created_at,
            row.updated_at
          ]
        );
      }
    }
    persistDatabase();
  }

  db.run(`
    CREATE INDEX IF NOT EXISTS idx_aulas_periodo_ordem
      ON aulas_periodo (sala, dia_semana, periodo, ativo, ordem, id);
  `);

  // Seed inicial somente quando o banco é criado pela primeira vez
  if (!dbExisted) {
    const countRow = queryOne('SELECT COUNT(*) AS total FROM aulas_periodo');
    if (!countRow || Number(countRow.total) === 0) {
      const defaults = [
        // 3º Ano
        ['3', 'manha', 1, 'entrada', 'ENTRADA', '07:00', 'cyan'],
        ['3', 'manha', 2, 'portugues', 'LÍNGUA PORTUGUESA', '07:10', 'cyan'],
        ['3', 'manha', 3, 'intervalo', 'INTERVALO', '07:50', 'orange'],
        ['3', 'manha', 4, 'matematica', 'MATEMÁTICA', '08:10', 'periwinkle'],
        ['3', 'tarde', 1, 'educacao_fisica', 'PRÁTICAS ESPORTIVAS', '13:10', 'cyan'],
        ['3', 'tarde', 2, 'intervalo', 'INTERVALO', '14:00', 'orange'],
        ['3', 'tarde', 3, 'geografia', 'GEOGRAFIA', '14:20', 'periwinkle'],
        ['3', 'tarde', 4, 'saida', 'HORA DA SAÍDA', '16:00', 'purple'],
        // 4º Ano
        ['4', 'manha', 1, 'entrada', 'ENTRADA', '07:00', 'cyan'],
        ['4', 'manha', 2, 'matematica', 'MATEMÁTICA', '07:10', 'cyan'],
        ['4', 'manha', 3, 'intervalo', 'INTERVALO', '07:50', 'orange'],
        ['4', 'manha', 4, 'ciencias', 'CIÊNCIAS', '08:10', 'periwinkle'],
        ['4', 'tarde', 1, 'historia', 'HISTÓRIA', '13:10', 'cyan'],
        ['4', 'tarde', 2, 'intervalo', 'INTERVALO', '14:00', 'orange'],
        ['4', 'tarde', 3, 'artes', 'ARTES', '14:20', 'periwinkle'],
        ['4', 'tarde', 4, 'saida', 'HORA DA SAÍDA', '16:00', 'purple'],
        // 5º Ano
        ['5', 'manha', 1, 'entrada', 'ENTRADA', '07:00', 'cyan'],
        ['5', 'manha', 2, 'portugues', 'LÍNGUA PORTUGUESA', '07:10', 'cyan'],
        ['5', 'manha', 3, 'intervalo', 'INTERVALO', '07:50', 'orange'],
        ['5', 'manha', 4, 'historia', 'HISTÓRIA', '08:10', 'periwinkle'],
        ['5', 'tarde', 1, 'robotica', 'ROBÓTICA', '13:10', 'cyan'],
        ['5', 'tarde', 2, 'intervalo', 'INTERVALO', '14:00', 'orange'],
        ['5', 'tarde', 3, 'ingles', 'INGLÊS', '14:20', 'periwinkle'],
        ['5', 'tarde', 4, 'saida', 'HORA DA SAÍDA', '16:00', 'purple']
      ];
      for (const dia of VALID_DIAS_SEMANA) {
        for (const [sala, periodo, ordem, materia, disciplina, horario, cor] of defaults) {
          db.run(
            `INSERT INTO aulas_periodo (sala, dia_semana, periodo, ordem, materia, disciplina, horario, cor, ativo)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
            [sala, dia, periodo, ordem, materia, disciplina, horario, cor]
          );
        }
      }
    }
    persistDatabase();
  }
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Corpo da requisição muito grande'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('JSON inválido'));
      }
    });
    req.on('error', reject);
  });
}

async function handleRequest(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname.replace(/\/+$/, '') || '/';

  try {
    // Health check
    if (req.method === 'GET' && pathname === '/api/health') {
      const countRow = queryOne('SELECT COUNT(*) AS total FROM aulas_periodo');
      sendJson(res, 200, {
        ok: true,
        engine: 'sqlite',
        dbPath: DB_PATH,
        totalAulas: Number(countRow?.total || 0)
      });
      return;
    }

    // GET /api/noticias (Feed automático da Ciência Hoje das Crianças - chc.org.br)
    if (req.method === 'GET' && pathname === '/api/noticias') {
      const result = await fetchNoticiasCHC();
      sendJson(res, 200, result);
      return;
    }

    // GET /api/noticia-img?url=... (Proxy seguro de thumbnails da CHC para compatibilidade com Android TV)
    if (req.method === 'GET' && pathname === '/api/noticia-img') {
      const targetUrl = parsedUrl.searchParams.get('url') || '';
      let parsedTarget = null;
      try {
        parsedTarget = new URL(targetUrl);
      } catch {
        parsedTarget = null;
      }
      if (
        !parsedTarget ||
        parsedTarget.protocol !== 'https:' ||
        (parsedTarget.hostname !== 'chc.org.br' && parsedTarget.hostname !== 'www.chc.org.br')
      ) {
        sendJson(res, 400, { success: false, error: 'URL de imagem não permitida.' });
        return;
      }

      const imgRes = await fetch(parsedTarget.toString(), {
        headers: { 'User-Agent': 'PainelSESI/1.0' }
      });
      if (!imgRes.ok) {
        res.writeHead(imgRes.status);
        res.end();
        return;
      }
      const contentType = imgRes.headers.get('content-type') || 'image/jpeg';
      const buf = Buffer.from(await imgRes.arrayBuffer());
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(buf);
      return;
    }

    // GET /api/aulas
    if (req.method === 'GET' && pathname === '/api/aulas') {
      const salaParam = parsedUrl.searchParams.get('sala');
      const diaSemanaParam =
        parsedUrl.searchParams.get('dia_semana') || parsedUrl.searchParams.get('diaSemana');
      const periodo = parsedUrl.searchParams.get('periodo');
      const onlyActive = parsedUrl.searchParams.get('onlyActive') !== 'false';

      const conditions = [];
      const params = [];

      if (salaParam) {
        conditions.push('sala = ?');
        params.push(normalizeSala(salaParam));
      }
      if (diaSemanaParam) {
        conditions.push('dia_semana = ?');
        params.push(normalizeDiaSemana(diaSemanaParam));
      }
      if (periodo === 'manha' || periodo === 'tarde') {
        conditions.push('periodo = ?');
        params.push(periodo);
      }
      if (onlyActive) {
        conditions.push('ativo = 1');
      }

      const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const rows = queryAll(
        `SELECT * FROM aulas_periodo ${where}
         ORDER BY
           sala ASC,
           CASE dia_semana
             WHEN 'segunda' THEN 1
             WHEN 'terca' THEN 2
             WHEN 'quarta' THEN 3
             WHEN 'quinta' THEN 4
             WHEN 'sexta' THEN 5
             ELSE 6
           END ASC,
           ordem ASC,
           id ASC`,
        params
      );

      sendJson(res, 200, {
        success: true,
        data: rows.map(formatAulaRow)
      });
      return;
    }

    // POST /api/aulas
    if (req.method === 'POST' && pathname === '/api/aulas') {
      const body = await readJsonBody(req);
      const sala = normalizeSala(body.sala);
      const periodo = body.periodo === 'tarde' ? 'tarde' : 'manha';
      const ordem = Math.max(1, Number(body.ordem) || 1);
      const materia = String(body.materia || 'portugues').trim();
      const disciplina = String(body.disciplina || '').trim().toUpperCase();
      const horario = String(body.horario || '').trim().toUpperCase();
      const cor = String(body.cor || 'pink').trim();
      const ativo = body.ativo === false ? 0 : 1;

      const rawDias =
        Array.isArray(body.dias_semana) && body.dias_semana.length > 0
          ? body.dias_semana
          : [body.dia_semana || 'segunda'];
      const diasUnicos = [...new Set(rawDias.map(normalizeDiaSemana))];

      if (!disciplina || !horario) {
        sendJson(res, 400, { success: false, error: 'Disciplina e horário são obrigatórios.' });
        return;
      }

      const now = new Date().toISOString();
      const createdList = [];
      for (const dia of diasUnicos) {
        db.run(
          `INSERT INTO aulas_periodo (sala, dia_semana, periodo, ordem, materia, disciplina, horario, cor, ativo, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [sala, dia, periodo, ordem, materia, disciplina, horario, cor, ativo, now, now]
        );
        const idRow = queryOne('SELECT last_insert_rowid() AS id');
        const created = queryOne('SELECT * FROM aulas_periodo WHERE id = ?', [idRow.id]);
        if (created) createdList.push(formatAulaRow(created));
      }
      persistDatabase();

      sendJson(res, 201, {
        success: true,
        data: createdList[0] || null,
        items: createdList
      });
      return;
    }

    // PATCH / PUT / DELETE /api/aulas/:id
    const idMatch = pathname.match(/^\/api\/aulas\/(\d+)$/);
    if (idMatch) {
      const id = Number(idMatch[1]);
      const existing = queryOne('SELECT * FROM aulas_periodo WHERE id = ?', [id]);
      if (!existing) {
        sendJson(res, 404, { success: false, error: 'Aula não encontrada.' });
        return;
      }

      if (req.method === 'PATCH' || req.method === 'PUT') {
        const body = await readJsonBody(req);
        const sala = body.sala !== undefined ? normalizeSala(body.sala) : normalizeSala(existing.sala);
        const dia_semana =
          body.dia_semana !== undefined
            ? normalizeDiaSemana(body.dia_semana)
            : normalizeDiaSemana(existing.dia_semana);
        const periodo =
          body.periodo !== undefined
            ? body.periodo === 'tarde'
              ? 'tarde'
              : 'manha'
            : existing.periodo;
        const ordem =
          body.ordem !== undefined ? Math.max(1, Number(body.ordem) || 1) : existing.ordem;
        const materia =
          body.materia !== undefined ? String(body.materia).trim() : existing.materia;
        const disciplina =
          body.disciplina !== undefined
            ? String(body.disciplina).trim().toUpperCase()
            : existing.disciplina;
        const horario =
          body.horario !== undefined
            ? String(body.horario).trim().toUpperCase()
            : existing.horario;
        const cor = body.cor !== undefined ? String(body.cor).trim() : existing.cor;
        const ativo =
          body.ativo !== undefined ? (body.ativo ? 1 : 0) : existing.ativo;
        const now = new Date().toISOString();

        db.run(
          `UPDATE aulas_periodo
             SET sala = ?, dia_semana = ?, periodo = ?, ordem = ?, materia = ?, disciplina = ?, horario = ?, cor = ?, ativo = ?, updated_at = ?
           WHERE id = ?`,
          [sala, dia_semana, periodo, ordem, materia, disciplina, horario, cor, ativo, now, id]
        );

        const updated = queryOne('SELECT * FROM aulas_periodo WHERE id = ?', [id]);
        persistDatabase();

        sendJson(res, 200, {
          success: true,
          data: formatAulaRow(updated)
        });
        return;
      }

      if (req.method === 'DELETE') {
        db.run('DELETE FROM aulas_periodo WHERE id = ?', [id]);
        persistDatabase();
        sendJson(res, 200, { success: true });
        return;
      }
    }

    sendJson(res, 404, { success: false, error: 'Rota não encontrada.' });
  } catch (err) {
    console.error('[SQLite API] Erro:', err);
    sendJson(res, 500, { success: false, error: err?.message || 'Erro interno no servidor SQLite.' });
  }
}

initDatabase()
  .then(() => {
    const server = http.createServer(handleRequest);
    server.listen(PORT, HOST, () => {
      console.log(`[SQLite API] Rodando em http://${HOST}:${PORT} | Banco: ${DB_PATH}`);
    });
  })
  .catch((err) => {
    console.error('[SQLite API] Falha ao iniciar banco SQLite:', err);
    process.exit(1);
  });
