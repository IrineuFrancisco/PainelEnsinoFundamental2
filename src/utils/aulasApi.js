/**
 * Cliente da API local SQLite (/api/aulas) para as Aulas dos Períodos (Manhã e Tarde).
 * Mantém todo o tráfego na rede interna do servidor (zero tráfego externo)
 * e guarda cache em localStorage como resiliência caso o serviço reinicie.
 */

const AULAS_CACHE_PREFIX = 'painel_fund2_aulas_sqlite_cache_v1_';
const NOTICIAS_CACHE_KEY = 'painel_fund2_noticias_cache_v1';

const API_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_AULAS_API_URL) || '/api/aulas';
const NOTICIAS_API_URL = API_BASE.replace(/\/aulas\/?$/, '/noticias');

function getCacheKey(sala) {
  return `${AULAS_CACHE_PREFIX}${sala || 'all'}`;
}

function readCachedAulas(sala) {
  try {
    const raw = localStorage.getItem(getCacheKey(sala));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeCachedAulas(sala, list) {
  try {
    localStorage.setItem(getCacheKey(sala), JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

async function parseApiResponse(response) {
  const text = await response.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!response.ok) {
    const msg =
      json?.error ||
      (response.status === 404 || response.status === 502
        ? 'API local de aulas (SQLite) indisponível. Verifique o serviço painel-aulas-api e o proxy /api no Nginx.'
        : `Erro HTTP ${response.status}`);
    throw new Error(msg);
  }

  return json || { success: true };
}

export async function fetchAulasLocal({
  sala = null,
  diaSemana = null,
  periodo = null,
  onlyActive = true
} = {}) {
  try {
    const params = new URLSearchParams();
    params.set('onlyActive', onlyActive ? 'true' : 'false');
    if (sala === '3' || sala === '4' || sala === '5') {
      params.set('sala', sala);
    }
    if (diaSemana) {
      params.set('dia_semana', diaSemana);
    }
    if (periodo === 'manha' || periodo === 'tarde') {
      params.set('periodo', periodo);
    }

    const res = await fetch(`${API_BASE}?${params.toString()}`, {
      cache: 'no-store'
    });
    const payload = await parseApiResponse(res);
    const list = Array.isArray(payload.data) ? payload.data : [];

    if (!periodo && !diaSemana && onlyActive) {
      writeCachedAulas(sala, list);
    }

    return { success: true, data: list, source: 'sqlite' };
  } catch (err) {
    console.warn('[Aulas SQLite API] Erro ao buscar aulas:', err);
    const cached = readCachedAulas(sala);
    const filtered = cached.filter((item) => {
      if (onlyActive && item.ativo === false) return false;
      if (sala && item.sala !== sala) return false;
      if (diaSemana && (item.dia_semana || 'segunda') !== diaSemana) return false;
      if (periodo && item.periodo !== periodo) return false;
      return true;
    });

    return {
      success: false,
      data: filtered,
      source: 'cache',
      error: err?.message || 'Não foi possível conectar à API local SQLite.'
    };
  }
}

export async function createAulaLocal({
  sala = '3',
  dia_semana = 'segunda',
  dias_semana = null,
  periodo = 'manha',
  ordem = 1,
  materia = 'portugues',
  disciplina = '',
  horario = '',
  cor = 'cyan',
  ativo = true
}) {
  try {
    const salaNorm = sala === '5' ? '5' : sala === '4' ? '4' : '3';
    const payloadBody = {
      sala: salaNorm,
      dia_semana,
      periodo,
      ordem: Number(ordem) || 1,
      materia,
      disciplina,
      horario,
      cor,
      ativo: Boolean(ativo)
    };
    if (Array.isArray(dias_semana) && dias_semana.length > 0) {
      payloadBody.dias_semana = dias_semana;
    }

    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payloadBody)
    });
    const payload = await parseApiResponse(res);
    return {
      success: true,
      data: payload.data,
      items: Array.isArray(payload.items) ? payload.items : payload.data ? [payload.data] : []
    };
  } catch (err) {
    console.error('[Aulas SQLite API] Erro ao criar aula:', err);
    return {
      success: false,
      error: err?.message || 'Não foi possível salvar a aula no SQLite local.'
    };
  }
}

export async function updateAulaLocal(id, updates) {
  try {
    const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates)
    });
    const payload = await parseApiResponse(res);
    return { success: true, data: payload.data };
  } catch (err) {
    console.error('[Aulas SQLite API] Erro ao atualizar aula:', err);
    return {
      success: false,
      error: err?.message || 'Não foi possível atualizar a aula no SQLite local.'
    };
  }
}

export async function deleteAulaLocal(id) {
  try {
    const res = await fetch(`${API_BASE}/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
    await parseApiResponse(res);
    return { success: true };
  } catch (err) {
    console.error('[Aulas SQLite API] Erro ao excluir aula:', err);
    return {
      success: false,
      error: err?.message || 'Não foi possível excluir a aula no SQLite local.'
    };
  }
}

export async function fetchNoticiasLocal() {
  try {
    const res = await fetch(NOTICIAS_API_URL, { cache: 'no-store' });
    const payload = await parseApiResponse(res);
    const list = Array.isArray(payload.data) ? payload.data : [];
    if (list.length > 0) {
      try {
        localStorage.setItem(NOTICIAS_CACHE_KEY, JSON.stringify(list));
      } catch {
        // ignore storage errors
      }
    }
    return { success: list.length > 0, data: list, source: payload.source || 'chc' };
  } catch (err) {
    console.warn('[Noticias API] Erro ao buscar notícias da CHC:', err);
    try {
      const cached = JSON.parse(localStorage.getItem(NOTICIAS_CACHE_KEY) || '[]');
      if (Array.isArray(cached) && cached.length > 0) {
        return { success: false, data: cached, source: 'cache' };
      }
    } catch {
      // ignore
    }
    return { success: false, data: [], source: 'empty' };
  }
}
