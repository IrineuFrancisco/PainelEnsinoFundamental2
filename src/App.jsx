import React, { useState, useEffect, useRef } from 'react';
import ModalSenhaAdmin from './components/ModalSenhaAdmin';
import AdminAvisos from './components/AdminAvisos';
import PortalProfessores from './components/PortalProfessores';

import {
  syncTimeWithServer,
  getSyncedDate,
  formatDateExtenso,
  formatTimeHMBR,
  getDiaSemanaChave,
  getBrasiliaTimeParts
} from './utils/timeSync';
import {
  loadPanelData,
  playChimeWithFadeIn,
  playAlertAudio,
  stopAlertAudio
} from './utils/mediaHelpers';
import {
  fetchAvisosSupabase,
  fetchLembretesSalaSupabase
} from './utils/supabaseClient';
import { fetchAulasLocal, fetchNoticiasLocal } from './utils/aulasApi';
import {
  getMateriaInfo,
  getCorCardHex,
  SALAS_FUNDAMENTAL_2,
  getSalaInfo
} from './utils/materiasCatalog';
import { Settings, X, BookOpen, NotebookPen } from 'lucide-react';

import './App.css';

export function getAlertDetails(keyOrTitle, customLabel = null, displayTime = null) {
  const str = String(keyOrTitle || '').toLowerCase();

  if (str.includes('bomdia') || str.includes('bom_dia') || str.includes('entrada') || displayTime === '07:00' || displayTime === '7:00') {
    return {
      key: 'entrada',
      titulo: 'Alerta bom dia',
      label: 'BOM DIA!',
      displayTime: displayTime || '07:00',
      audio: './sons/bom dia.mp3',
      illustration: './images/figma/alerta-segunda-aula.png',
      roundedPillArt: true,
      titleOnTop: false
    };
  }

  if (str.includes('manhã') || str.includes('manha') || str.includes('cafe_manha') || displayTime === '07:50' || displayTime === '7:50') {
    return {
      key: 'cafe_manha',
      titulo: 'Alerta café da manhã',
      label: 'CAFÉ DA MANHÃ',
      displayTime: displayTime || '07:50',
      audio: './sons/comer comer.mp3',
      illustration: './images/figma/alerta-cafe-manha.png',
      roundedPillArt: false,
      titleOnTop: false
    };
  }

  if (str.includes('segunda') || str.includes('aula') || str.includes('segunda_aula') || displayTime === '09:00' || displayTime === '9:00') {
    return {
      key: 'segunda_aula',
      titulo: 'Alerta segunda aula',
      label: 'FIM DA 2º AULA',
      displayTime: displayTime || '09:00',
      audio: null,
      illustration: './images/figma/alerta-segunda-aula.png',
      roundedPillArt: true,
      titleOnTop: false
    };
  }

  if (str.includes('almoço') || str.includes('almoco') || displayTime === '10:40' || displayTime === '11:30') {
    return {
      key: 'almoco',
      titulo: 'Alerta almoço',
      label: 'ALMOÇO',
      displayTime: displayTime || '11:30',
      audio: './sons/taNaHoraDoPaPa.mp3',
      illustration: './images/figma/alerta-almoco.png',
      roundedPillArt: false,
      titleOnTop: false
    };
  }

  if (str.includes('tarde') || str.includes('cafe_tarde') || displayTime === '14:00') {
    return {
      key: 'cafe_tarde',
      titulo: 'Alerta café da tarde',
      label: 'CAFÉ DA TARDE',
      displayTime: displayTime || '14:00',
      audio: './sons/comer comer.mp3',
      illustration: './images/figma/alerta-cafe-tarde.png',
      roundedPillArt: false,
      titleOnTop: false
    };
  }

  if (str.includes('saida_quarta') || str.includes('quarta')) {
    return {
      key: 'saida_quarta',
      titulo: 'Saída Quarta-Feira',
      label: 'HORA DA SAÍDA',
      displayTime: displayTime || '11:30',
      audio: './sons/tchau.mp3',
      illustration: './images/figma/alerta-saida.png',
      roundedPillArt: false,
      titleOnTop: true
    };
  }

  if (str.includes('saida') || str.includes('saída') || displayTime === '16:00') {
    return {
      key: 'saida',
      titulo: 'Alerta saida',
      label: 'HORA DA SAÍDA',
      displayTime: displayTime || '16:00',
      audio: './sons/tchau.mp3',
      illustration: './images/figma/alerta-saida.png',
      roundedPillArt: false,
      titleOnTop: true
    };
  }

  return {
    key: 'custom',
    titulo: keyOrTitle || 'Alerta',
    label: customLabel || 'ALERTA ESCOLAR',
    displayTime: displayTime || '00:00',
    audio: null,
    illustration: './images/figma/alerta-segunda-aula.png',
    roundedPillArt: true,
    titleOnTop: false
  };
}

export function buildAlertFromAula(aula, matchedHM) {
  const matInfo = getMateriaInfo(aula?.materia || aula?.disciplina);
  const tipo = matInfo?.tipoAlerta || 'troca_aula';
  const displayTime = matchedHM || extractStartTime(aula?.horario);
  const customLabel = String(aula?.disciplina || matInfo?.label || 'TROCA DE AULA').trim().toUpperCase();

  if (tipo === 'entrada') {
    return {
      ...getAlertDetails('entrada', customLabel || 'BOM DIA!', displayTime),
      label: customLabel && customLabel !== 'ENTRADA' ? customLabel : 'BOM DIA!'
    };
  }
  if (tipo === 'saida') {
    return {
      ...getAlertDetails('saida', customLabel || 'HORA DA SAÍDA', displayTime),
      label: customLabel || 'HORA DA SAÍDA'
    };
  }
  if (tipo === 'cafe_manha') {
    return {
      ...getAlertDetails('cafe_manha', customLabel || 'CAFÉ DA MANHÃ', displayTime),
      label: customLabel || 'CAFÉ DA MANHÃ'
    };
  }
  if (tipo === 'almoco') {
    return {
      ...getAlertDetails('almoco', customLabel || 'ALMOÇO', displayTime),
      label: customLabel || 'ALMOÇO'
    };
  }
  if (tipo === 'cafe_tarde') {
    return {
      ...getAlertDetails('cafe_tarde', customLabel || 'CAFÉ DA TARDE', displayTime),
      label: customLabel || 'CAFÉ DA TARDE'
    };
  }
  if (tipo === 'intervalo') {
    return {
      key: `intervalo-${aula?.id || displayTime}`,
      titulo: customLabel || 'INTERVALO',
      subtitle: 'HORA DO INTERVALO',
      label: customLabel || 'INTERVALO',
      displayTime,
      audio: null,
      illustration: './images/figma/alerta-segunda-aula.png',
      roundedPillArt: true,
      titleOnTop: false
    };
  }

  // Troca de aula normal para qualquer disciplina cadastrada pelo professor
  return {
    key: `aula-${aula?.id || displayTime}`,
    titulo: `Troca de aula: ${customLabel}`,
    subtitle: 'TROCA DE AULA',
    label: customLabel,
    displayTime,
    audio: null,
    illustration: './images/figma/alerta-segunda-aula.png',
    roundedPillArt: true,
    titleOnTop: false
  };
}

function checkIsPortalProfessoresUrl() {
  if (typeof window === 'undefined') return false;
  const hash = (window.location.hash || '').toLowerCase();
  const params = new URLSearchParams(window.location.search || '');
  return (
    hash === '#professores' ||
    hash === '#/professores' ||
    params.get('modo') === 'professores' ||
    params.has('professores')
  );
}

const TV_DESIGN_WIDTH = 1440;
const TV_DESIGN_HEIGHT = 810;
const SALA_STORAGE_KEY = 'painel_fund2_sala_atual_v1';

function normalizeSalaFund2(value) {
  const str = String(value || '').trim().toLowerCase();
  if (str === '5' || str.includes('5')) return '5';
  if (str === '4' || str.includes('4')) return '4';
  return '3';
}

function detectInitialSala() {
  if (typeof window === 'undefined') return '3';
  try {
    const params = new URLSearchParams(window.location.search || '');
    const salaParam = (params.get('sala') || '').trim().toLowerCase();
    if (salaParam) {
      const norm = normalizeSalaFund2(salaParam);
      localStorage.setItem(SALA_STORAGE_KEY, norm);
      return norm;
    }
    const saved = localStorage.getItem(SALA_STORAGE_KEY);
    if (saved === '3' || saved === '4' || saved === '5') return saved;
  } catch {
    // ignore storage errors
  }
  return '3';
}

function lembretePertenceASala(lembrete, salaAtual) {
  const s = String(lembrete?.sala || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
  if (!s || s.includes('todas') || s.includes('geral') || s.includes('fundamental')) {
    return true;
  }
  const has3 = s.includes('3');
  const has4 = s.includes('4');
  const has5 = s.includes('5');
  const has1 = s.includes('1');
  const has2 = s.includes('2');
  // Se for exclusivo de 1º/2º ano, não exibe no 3º/4º/5º ano
  if ((has1 || has2) && !has3 && !has4 && !has5) return false;
  if (has3 || has4 || has5) {
    if (salaAtual === '3') return has3;
    if (salaAtual === '4') return has4;
    if (salaAtual === '5') return has5;
  }
  return true;
}

function extractStartTime(horario = '') {
  const str = String(horario || '').trim();
  const match = str.match(/(\d{1,2}:\d{2})/);
  if (!match) return str || '07:00';
  const [h, m] = match[1].split(':');
  return `${h.padStart(2, '0')}:${m}`;
}

function formatDisciplinaDisplay(text = '') {
  const str = String(text || '').trim();
  if (!str) return '';
  // Mantém capitalização natural se já vier mista; se vier tudo em MAIÚSCULAS, converte para Title Case legível
  if (str === str.toUpperCase() && str.length > 3) {
    const lowerWords = new Set(['de', 'da', 'do', 'das', 'dos', 'e', 'em', 'na', 'no']);
    return str
      .toLowerCase()
      .split(/\s+/)
      .map((w, i) => (i > 0 && lowerWords.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
      .join(' ');
  }
  return str;
}

function formatNoticiaDate(iso) {
  if (!iso) return 'Recente';
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return 'Recente';
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return 'Recente';
  }
}

function calcTvScale() {
  if (typeof window === 'undefined') return 1;
  return Math.min(window.innerWidth / TV_DESIGN_WIDTH, window.innerHeight / TV_DESIGN_HEIGHT);
}

const NOTICIAS_FALLBACK = [
  { id: 'chc-1', titulo: 'Notícia 1', mensagem: 'Nova descoberta do dia na Ciência Hoje das Crianças' },
  { id: 'chc-2', titulo: 'Notícia 2', mensagem: 'Curiosidades sobre o planeta e o espaço para explorar' },
  { id: 'chc-3', titulo: 'Notícia 3', mensagem: 'Dicas de leitura e experimentos científicos para a turma' }
];

export default function App() {
  const [syncedDate, setSyncedDate] = useState(getSyncedDate());
  const [, setIsSynced] = useState(false);
  const [panelData, setPanelData] = useState(null);
  const [salaAtual, setSalaAtual] = useState(detectInitialSala);
  const [lembretesSala, setLembretesSala] = useState([]);
  const [aulasPeriodo, setAulasPeriodo] = useState([]);
  const [noticiasFeed, setNoticiasFeed] = useState([]);
  const [noticiasPageIndex, setNoticiasPageIndex] = useState(0);
  const [tvScale, setTvScale] = useState(calcTvScale);
  const [isPortalProfessoresOpen, setIsPortalProfessoresOpen] = useState(checkIsPortalProfessoresUrl);

  // Modals, Alerts & Avisos Carousel
  const [isModalSenhaOpen, setIsModalSenhaOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAlertMenuOpen, setIsAlertMenuOpen] = useState(false);
  const logoMenuRef = useRef(null);
  const [currentAlert, setCurrentAlert] = useState(null);
  const [avisoIndex, setAvisoIndex] = useState(0);
  const [currentView, setCurrentView] = useState('principal'); // 'principal' | 'leitura'
  const [periodoOverride] = useState(null);

  // 1. Load panel data (Offline First via /avisos.json) + Supabase Sync (Avisos / Notícias)
  useEffect(() => {
    async function fetchData() {
      const res = await loadPanelData();
      if (res.data) {
        let current = res.data;
        setPanelData(current);

        const supAvisos = await fetchAvisosSupabase(current);
        if (supAvisos.success && supAvisos.data) {
          current = { ...current, avisos: supAvisos.data };
        }
        setPanelData(current);
      }
    }
    fetchData();
  }, []);

  const panelDataRef = useRef(panelData);
  useEffect(() => {
    panelDataRef.current = panelData;
  }, [panelData]);

  // Polling periódico de notícias/avisos (a cada 60 segundos) + Feed automático da CHC (a cada 10 minutos)
  useEffect(() => {
    let active = true;
    async function syncNoticias() {
      const res = await fetchNoticiasLocal();
      if (active && res.data && res.data.length > 0) {
        setNoticiasFeed(res.data);
      }
    }
    syncNoticias();

    const noticiasInterval = setInterval(syncNoticias, 10 * 60 * 1000);
    const avisosInterval = setInterval(async () => {
      if (!panelDataRef.current) return;
      const supRes = await fetchAvisosSupabase(panelDataRef.current);
      if (supRes.success && supRes.data) {
        setPanelData((prev) => (prev ? { ...prev, avisos: supRes.data } : prev));
      }
    }, 60000);

    return () => {
      active = false;
      clearInterval(noticiasInterval);
      clearInterval(avisosInterval);
    };
  }, []);

  // Rotação das notícias exibidas (2 cards estilo YouTube por vez) a cada 15 segundos
  useEffect(() => {
    if (noticiasFeed.length <= 2) return;
    const totalPages = Math.ceil(noticiasFeed.length / 2);
    const timer = setInterval(() => {
      setNoticiasPageIndex((prev) => (prev + 1) % totalPages);
    }, 15000);
    return () => clearInterval(timer);
  }, [noticiasFeed.length]);

  // Escuta mudanças no hash (#professores)
  useEffect(() => {
    const handleHashChange = () => {
      setIsPortalProfessoresOpen(checkIsPortalProfessoresUrl());
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const abrirPortalProfessores = () => {
    setIsAlertMenuOpen(false);
    const url = new URL(window.location.href);
    url.searchParams.set('sala', salaAtual);
    url.hash = '#professores';
    const novaAba = window.open(url.toString(), '_blank', 'noopener,noreferrer');
    if (!novaAba) {
      // Fallback caso o navegador/kiosk bloqueie abertura de nova aba
      setIsPortalProfessoresOpen(true);
      if (window.location.hash !== '#professores') {
        window.location.hash = '#professores';
      }
    }
  };

  const trocarSala = (novaSala) => {
    const salaNorm = normalizeSalaFund2(novaSala);
    setSalaAtual(salaNorm);
    setIsAlertMenuOpen(false);
    try {
      localStorage.setItem(SALA_STORAGE_KEY, salaNorm);
      const url = new URL(window.location.href);
      url.searchParams.set('sala', salaNorm);
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch {
      // ignore
    }
  };

  const fecharPortalProfessores = async () => {
    setIsPortalProfessoresOpen(false);
    if (window.location.hash === '#professores' || window.location.hash === '#/professores') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    const [resLembretes, resAulas] = await Promise.all([
      fetchLembretesSalaSupabase({ onlyActive: true }),
      fetchAulasLocal({ sala: salaAtual, onlyActive: true })
    ]);
    if (resLembretes.success) {
      setLembretesSala(resLembretes.data);
    }
    if (resAulas.success || resAulas.data.length > 0) {
      setAulasPeriodo(resAulas.data);
    }
  };

  // Busca inicial e polling periódico (a cada 15s) dos lembretes e aulas da sala atual
  useEffect(() => {
    let isMounted = true;

    async function syncSalaDados() {
      const [resLembretes, resAulas] = await Promise.all([
        fetchLembretesSalaSupabase({ onlyActive: true }),
        fetchAulasLocal({ sala: salaAtual, onlyActive: true })
      ]);
      if (!isMounted) return;
      if (resLembretes.success) {
        setLembretesSala(resLembretes.data);
      }
      if (resAulas.success || resAulas.data.length > 0) {
        setAulasPeriodo(resAulas.data);
      }
    }

    syncSalaDados();
    const interval = setInterval(syncSalaDados, 15000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [salaAtual]);

  // Rotação dos alertas/lembretes ativos a cada 12 segundos na barra inferior ALERTA:
  useEffect(() => {
    const activeList = lembretesSala.filter((item) => lembretePertenceASala(item, salaAtual));
    if (activeList.length <= 1) return;

    const interval = setInterval(() => {
      setAvisoIndex((prev) => (prev + 1) % activeList.length);
    }, 12000);

    return () => clearInterval(interval);
  }, [lembretesSala, salaAtual]);

  // Alternância automática de exibição (Painel Principal <-> Frases de Convivência TV-2)
  useEffect(() => {
    const ROTATION_INTERVAL_MS = 30 * 1000;
    const timer = setInterval(() => {
      setCurrentView((prev) => (prev === 'principal' ? 'leitura' : 'principal'));
    }, ROTATION_INTERVAL_MS);

    return () => clearInterval(timer);
  }, []);

  // 2. High-precision HTTP Time Sync
  useEffect(() => {
    async function sync() {
      const res = await syncTimeWithServer();
      setIsSynced(res.success);
    }
    sync();
    const interval = setInterval(sync, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  // 3. Smart TV Kiosk Mode Resilience
  useEffect(() => {
    let wakeLock = null;

    if (typeof window.fully !== 'undefined' && window.fully) {
      try {
        if (typeof window.fully.keepScreenOn === 'function') window.fully.keepScreenOn(true);
        if (typeof window.fully.turnScreenOn === 'function') window.fully.turnScreenOn();
        if (typeof window.fully.hideNavigationBar === 'function') window.fully.hideNavigationBar();
        if (typeof window.fully.hideStatusBar === 'function') window.fully.hideStatusBar();
      } catch (e) {
        console.warn('[FullyKiosk] Aviso ao aplicar comandos nativos:', e);
      }
    }

    async function requestWakeLock() {
      try {
        if ('wakeLock' in navigator && navigator.wakeLock && typeof navigator.wakeLock.request === 'function') {
          wakeLock = await navigator.wakeLock.request('screen');
        }
      } catch {
        // ignore
      }
    }
    requestWakeLock();

    const unlockAudio = () => {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          const dummyCtx = new AudioCtx();
          if (dummyCtx.state === 'suspended') {
            dummyCtx.resume();
          }
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener('click', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    window.addEventListener('touchstart', unlockAudio, { once: true });

    return () => {
      if (wakeLock && typeof wakeLock.release === 'function') {
        wakeLock.release().catch(() => {});
      }
      window.removeEventListener('click', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
    };
  }, []);

  const aulasPeriodoRef = useRef(aulasPeriodo);
  useEffect(() => {
    aulasPeriodoRef.current = aulasPeriodo;
  }, [aulasPeriodo]);

  const lastTriggeredAlarmRef = useRef('');

  const handleCloseAlert = () => {
    stopAlertAudio();
    setCurrentAlert(null);
  };

  const triggerAlertDetails = (details) => {
    if (!details) return;
    if (details.audio) {
      playAlertAudio(details.audio, {
        onEnded: () => {
          handleCloseAlert();
        }
      });
    } else {
      playChimeWithFadeIn({ durationSecs: 5 });
    }
    setCurrentAlert(details);
    setIsAlertMenuOpen(false);
  };

  const triggerAlert = (key, customTime = null) => {
    const details = getAlertDetails(key, null, customTime);
    triggerAlertDetails(details);
  };

  // 4. Tick 1s + dispara alarmes estritamente pelos horários dos cards inseridos pelo professor para a sala e dia atuais + reload às 03:00 AM
  useEffect(() => {
    const timer = setInterval(() => {
      const now = getSyncedDate();
      setSyncedDate(now);

      const brNow = getBrasiliaTimeParts(now);

      if (brNow.hours === 3 && brNow.minutes === 0 && brNow.seconds === 0) {
        window.location.reload();
        return;
      }

      if (brNow.seconds === 0) {
        const hm = `${String(brNow.hours).padStart(2, '0')}:${String(brNow.minutes).padStart(2, '0')}`;
        const diaHoje = getDiaSemanaChave(now);
        const diaAtivo = ['segunda', 'terca', 'quarta', 'quinta', 'sexta'].includes(diaHoje)
          ? diaHoje
          : 'segunda';

        // Considera todas as aulas/cards ativos (Manhã e Tarde) cadastrados pelo professor para a sala atual no dia de hoje
        const cardsDoDia = (aulasPeriodoRef.current || []).filter(
          (a) => a.ativo !== false && (a.dia_semana || 'segunda') === diaAtivo
        );

        const matchedCard = cardsDoDia.find((a) => extractStartTime(a.horario) === hm);
        if (matchedCard) {
          const triggerKey = `${diaAtivo}-${hm}-${matchedCard.id}`;
          if (lastTriggeredAlarmRef.current !== triggerKey) {
            lastTriggeredAlarmRef.current = triggerKey;
            const details = buildAlertFromAula(matchedCard, hm);
            triggerAlertDetails(details);
          }
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Proportional 16:9 TV scale
  useEffect(() => {
    const handleResize = () => setTvScale(calcTvScale());
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  // Close hidden SESI logo menu on click outside
  useEffect(() => {
    if (!isAlertMenuOpen) return;
    const handleClickOutside = (event) => {
      if (logoMenuRef.current && !logoMenuRef.current.contains(event.target)) {
        setIsAlertMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isAlertMenuOpen]);

  // Auto close alert overlay after 30 seconds
  useEffect(() => {
    if (currentAlert) {
      const autoClose = setTimeout(() => {
        handleCloseAlert();
      }, 30000);
      return () => clearTimeout(autoClose);
    }
  }, [currentAlert]);

  if (isPortalProfessoresOpen) {
    return (
      <PortalProfessores
        salaInicial={salaAtual}
        onBackToPanel={fecharPortalProfessores}
        onLembretesUpdated={setLembretesSala}
        onAulasUpdated={(todasAulas) => {
          setAulasPeriodo((todasAulas || []).filter((a) => normalizeSalaFund2(a.sala) === salaAtual));
        }}
      />
    );
  }

  if (!panelData) {
    return (
      <div className="tv-viewport">
        <div className="tv-frame-container" style={{ transform: `scale(${tvScale})` }}>
          <div className="tv-canvas" style={{ alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <img src="./images/figma/sesi-logo.png" alt="SESI" style={{ height: '72px' }} />
            <h2 style={{ fontFamily: 'var(--font-main)', fontSize: '2rem', fontWeight: 600 }}>
              Carregando Painel SESI (3º, 4º e 5º Ano)...
            </h2>
          </div>
        </div>
      </div>
    );
  }

  const diaChave = getDiaSemanaChave(syncedDate);
  const salaInfo = getSalaInfo(salaAtual);
  const lembretesDaSalaAtual = lembretesSala.filter((item) => lembretePertenceASala(item, salaAtual));
  const currentAlerta =
    lembretesDaSalaAtual.length > 0
      ? lembretesDaSalaAtual[avisoIndex % lembretesDaSalaAtual.length]
      : null;

  // Período automático pelo horário de Brasília (Manhã até 11:59 / Tarde a partir das 12:00)
  const isTardeAuto = getBrasiliaTimeParts(syncedDate).hours >= 12;
  const isTarde = periodoOverride !== null ? periodoOverride === 'tarde' : isTardeAuto;
  const periodoAtualChave = isTarde ? 'tarde' : 'manha';

  const aulasManhaDefault = [
    { id: 'def-m1', materia: 'portugues', disciplina: 'Língua Portuguesa', horario: '07:00', cor: 'cyan' },
    { id: 'def-m2', materia: 'intervalo', disciplina: 'Intervalo', horario: '07:50', cor: 'orange' },
    { id: 'def-m3', materia: 'matematica', disciplina: 'Matemática', horario: '08:10', cor: 'periwinkle' }
  ];

  const aulasTardeDefault = [
    { id: 'def-t1', materia: 'educacao_fisica', disciplina: 'Práticas Esportivas', horario: '13:10', cor: 'cyan' },
    { id: 'def-t2', materia: 'intervalo', disciplina: 'Intervalo', horario: '14:00', cor: 'orange' },
    { id: 'def-t3', materia: 'geografia', disciplina: 'Geografia', horario: '14:20', cor: 'periwinkle' }
  ];

  const diaAulasChave = ['segunda', 'terca', 'quarta', 'quinta', 'sexta'].includes(diaChave)
    ? diaChave
    : 'segunda';

  const aulasDoPeriodoDia = aulasPeriodo.filter(
    (a) =>
      a.periodo === periodoAtualChave &&
      (a.dia_semana || 'segunda') === diaAulasChave
  );

  const aulasExibidas =
    aulasDoPeriodoDia.length > 0
      ? aulasDoPeriodoDia
      : isTarde
        ? aulasTardeDefault
        : aulasManhaDefault;

  // Feed de Notícias: prioriza notícias reais da CHC (chc.org.br), com fallback para avisos preenchidos / fallback padrão
  const avisosAtivos = (panelData.avisos || []).filter(
    (a) => a.ativo !== false && Boolean(String(a.titulo || a.mensagem || '').trim())
  );
  const todasNoticias =
    noticiasFeed.length > 0
      ? noticiasFeed
      : avisosAtivos.length > 0
        ? avisosAtivos
        : NOTICIAS_FALLBACK;
  const totalPaginasNoticias = Math.max(1, Math.ceil(todasNoticias.length / 2));
  const paginaNoticiasAtual = noticiasPageIndex % totalPaginasNoticias;
  const inicioNoticias = paginaNoticiasAtual * 2;
  const noticiasExibidas = todasNoticias.slice(inicioNoticias, inicioNoticias + 2);

  const alertaTextoBarra = currentAlerta
    ? currentAlerta.titulo && currentAlerta.mensagem
      ? `${currentAlerta.titulo} — ${currentAlerta.mensagem}`
      : currentAlerta.mensagem || currentAlerta.titulo
    : isTarde
      ? 'Guardar o material na saída'
      : 'Pegar os materiais ao chegar';

  return (
    <div className="tv-viewport">
      <div className="tv-frame-container" style={{ transform: `scale(${tvScale})` }}>
        <div className="tv-canvas">
          {/* Top Header Row — Figma TV-1 / TV-10 */}
          <header className="header-row">
            <div className="sesi-logo-block" ref={logoMenuRef}>
              <button
                type="button"
                className="sesi-logo-trigger"
                onClick={() => setIsAlertMenuOpen((prev) => !prev)}
                aria-label="Abrir menu de serviços do painel"
                aria-expanded={isAlertMenuOpen}
              >
                <img src="./images/figma/sesi-logo.png" alt="Logo SESI" className="sesi-logo-img" />
              </button>

              {isAlertMenuOpen && (
                <div className="alert-dropdown-menu sesi-service-menu">
                  <div className="dropdown-title">Sala desta TV</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                    {SALAS_FUNDAMENTAL_2.map((s) => (
                      <button
                        key={s.key}
                        onClick={() => trocarSala(s.key)}
                        style={{
                          background: salaAtual === s.key ? '#0284C7' : '#F1F5F9',
                          color: salaAtual === s.key ? '#FFFFFF' : '#1E293B',
                          fontWeight: 800,
                          justifyContent: 'center',
                          padding: '9px 6px'
                        }}
                      >
                        🏫 {s.label}
                      </button>
                    ))}
                  </div>

                  <div className="dropdown-title" style={{ marginTop: 4 }}>Serviços e Telas</div>
                  <button
                    onClick={abrirPortalProfessores}
                    style={{ background: '#E0F2FE', color: '#0369A1', fontWeight: 800 }}
                  >
                    <NotebookPen size={16} /> Ambiente dos Professores
                  </button>
                  <button
                    onClick={() => {
                      setCurrentView((prev) => (prev === 'principal' ? 'leitura' : 'principal'));
                      setIsAlertMenuOpen(false);
                    }}
                    style={{ background: '#F3E8FF', color: '#6B21A8', fontWeight: 800 }}
                  >
                    <BookOpen size={16} />{' '}
                    {currentView === 'principal' ? 'Exibir Frases de Convivência' : 'Exibir Painel Principal'}
                  </button>
                  <button
                    onClick={() => {
                      setIsAlertMenuOpen(false);
                      setIsModalSenhaOpen(true);
                    }}
                    style={{ background: '#F1F5F9', color: '#1E293B', fontWeight: 800 }}
                  >
                    <Settings size={16} /> Gerenciador Administrativo
                  </button>

                  <div className="dropdown-title" style={{ marginTop: 4 }}>Testar Alertas Programados</div>
                  <button onClick={() => triggerAlert('entrada', '07:00')}>
                    ☀️ 07:00 - Entrada (bom dia.mp3)
                  </button>
                  <button onClick={() => triggerAlert('cafe_manha', '07:50')}>
                    ☕ 07:50 - Café da Manhã (comer comer.mp3)
                  </button>
                  <button onClick={() => triggerAlert('segunda_aula', '09:00')}>
                    🔔 09:00 - Fim da 2ª Aula (Sinal Escolar)
                  </button>
                  <button onClick={() => triggerAlert('almoco', '11:30')}>
                    🍲 11:30 - Almoço (taNaHoraDoPaPa.mp3)
                  </button>
                  <button onClick={() => triggerAlert('cafe_tarde', '14:00')}>
                    🍎 14:00 - Café da Tarde (comer comer.mp3)
                  </button>
                  <button onClick={() => triggerAlert('saida', '16:00')}>
                    🚌 16:00 - Hora da Saída (tchau.mp3)
                  </button>
                  <button
                    onClick={() => triggerAlert('saida_quarta', '11:30')}
                    style={{ background: '#FEF3C7', color: '#92400E', fontWeight: 800 }}
                  >
                    📅 11:30 - Saída Quarta-Feira (tchau.mp3)
                  </button>
                </div>
              )}
            </div>

            <div className="header-pill-container">
              <div className="date-display-center">
                <span className="date-pill-text">
                  {formatDateExtenso(syncedDate)}
                </span>
              </div>

              <div className="clock-pill-standalone" aria-label="Relógio atual">
                <span className="clock-standalone-text">
                  {formatTimeHMBR(syncedDate)}
                </span>
              </div>
            </div>
          </header>

          {/* Main View vs Frases de Convivência (TV - 2) */}
          {currentView === 'principal' ? (
            <main className="fund2-main-grid">
              {/* Left Column: Grade de Aulas + Barra de ALERTA */}
              <div className="fund2-left-col">
                <section className="fund2-grade-card">
                  <div className="fund2-card-header">
                    <h2 className="fund2-card-title">
                      {isTarde ? 'Grade de aulas da tarde:' : 'Grade de aulas da manhã:'}
                    </h2>
                    <span className="fund2-sala-badge">{salaInfo.label}</span>
                  </div>

                  <div className={`fund2-aulas-list ${aulasExibidas.length >= 6 ? 'compact' : ''}`}>
                    {aulasExibidas.map((aula, idx) => {
                      const matInfo = getMateriaInfo(aula.materia || aula.disciplina);
                      const bgColor = getCorCardHex(aula.cor || matInfo.corPadrao);
                      const startTime = extractStartTime(aula.horario);
                      const hasRange =
                        String(aula.horario || '').toUpperCase().includes('ÀS') ||
                        String(aula.horario || '').toUpperCase().includes('AS') ||
                        String(aula.horario || '').includes('-');
                      return (
                        <div key={aula.id || idx} className="fund2-aula-row">
                          <div className="fund2-aula-time">{startTime}</div>
                          <div className="fund2-aula-pill" style={{ backgroundColor: bgColor }}>
                            <span className="fund2-aula-name">
                              {formatDisciplinaDisplay(aula.disciplina || matInfo.label)}
                            </span>
                            {hasRange && (
                              <span className="fund2-aula-range">{aula.horario}</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Bottom ALERTA bar matching Figma Rectangle 3 */}
                <section
                  className="fund2-alerta-bar"
                  style={
                    currentAlerta?.cor
                      ? { borderLeft: `8px solid ${currentAlerta.cor}` }
                      : undefined
                  }
                >
                  <span className="fund2-alerta-label">ALERTA:</span>
                  <span className="fund2-alerta-text">{alertaTextoBarra}</span>
                </section>
              </div>

              {/* Right Column: Feed de Notícias (Estilo YouTube) + Logo CHC */}
              <aside className="fund2-news-card">
                <div className="fund2-news-header">
                  <h2 className="fund2-news-title">Feed de Notícias</h2>
                  {totalPaginasNoticias > 1 && (
                    <div className="fund2-news-dots" role="tablist" aria-label="Páginas de notícias">
                      {Array.from({ length: totalPaginasNoticias }).map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          aria-label={`Página ${i + 1} de notícias`}
                          className={`fund2-news-dot ${i === paginaNoticiasAtual ? 'active' : ''}`}
                          onClick={() => setNoticiasPageIndex(i)}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="fund2-yt-list">
                  {noticiasExibidas.map((item, index) => {
                    const tituloLimpo =
                      item.titulo && !String(item.titulo).toLowerCase().startsWith('notícia')
                        ? item.titulo
                        : item.mensagem;
                    const dataFmt = formatNoticiaDate(item.data);
                    const hrefNoticia = item.link || 'https://chc.org.br/';
                    return (
                      <a
                        key={item.id || index}
                        href={hrefNoticia}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="fund2-yt-card"
                        title={`Abrir matéria: ${tituloLimpo}`}
                      >
                        <div className="fund2-yt-thumb-wrap">
                          {item.imagem ? (
                            <img
                              src={item.imagem}
                              alt={tituloLimpo}
                              className="fund2-yt-thumb"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className="fund2-yt-thumb-fallback">
                              <img src="./images/figma/chc-jornal.png" alt="CHC" />
                            </div>
                          )}
                          <span className="fund2-yt-badge">
                            #{inicioNoticias + index + 1} • CHC
                          </span>
                        </div>

                        <div className="fund2-yt-body">
                          <div className="fund2-yt-avatar">
                            <img src="./images/figma/chc-jornal.png" alt="CHC" />
                          </div>
                          <div className="fund2-yt-meta-col">
                            <h3 className="fund2-yt-title">{tituloLimpo}</h3>
                            <div className="fund2-yt-channel">
                              <span>Ciência Hoje das Crianças</span>
                              <span className="fund2-yt-verified" aria-hidden="true">✓</span>
                              <span>• {dataFmt}</span>
                            </div>
                          </div>
                        </div>
                      </a>
                    );
                  })}
                </div>

                <div className="fund2-chc-footer">
                  <a
                    href="https://chc.org.br/"
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Abrir site Ciência Hoje das Crianças"
                  >
                    <img
                      src="./images/figma/chc-jornal.png"
                      alt="CHC — Ciência Hoje das Crianças"
                      className="fund2-chc-logo"
                    />
                  </a>
                </div>
              </aside>
            </main>
          ) : (
            <main className="leitura-view-container">
              <div className="fund2-convivencia-grid">
                <div className="leitura-row">
                  <div className="leitura-pill">Bom Dia</div>
                  <div className="leitura-pill">Boa Tarde</div>
                  <div className="leitura-pill">Boa Aula Hoje</div>
                </div>
                <div className="leitura-row">
                  <div className="leitura-pill">Organize a Sala</div>
                  <div className="leitura-pill">Respeite os Colegas</div>
                </div>
                <div className="leitura-row">
                  <div className="leitura-pill">Foco nos Estudos</div>
                  <div className="leitura-pill">Respeite as Professoras</div>
                </div>
              </div>
            </main>
          )}

          {/* Fullscreen Alert Overlay matching Figma TV-3, TV-4, TV-5, TV-6, TV-8, TV-9 */}
          {currentAlert && (
            <div className="alert-fullscreen-overlay">
              <div className="alert-canvas">
                <header className="header-row">
                  <div className="sesi-logo-block">
                    <img src="./images/figma/sesi-logo.png" alt="Logo SESI" className="sesi-logo-img" />
                  </div>
                  <div className="header-pill-container">
                    <div className="date-display-center">
                      <span className="date-pill-text">
                        {formatDateExtenso(syncedDate)}
                      </span>
                    </div>
                    <div className="clock-pill-standalone">
                      <span className="clock-standalone-text">
                        {currentAlert.displayTime || formatTimeHMBR(syncedDate)}
                      </span>
                    </div>
                  </div>
                </header>

                <div className="alert-center-circle">
                  <div className="fund2-alert-circle-outer">
                    <img
                      src="./images/figma/ellipse-outer.svg"
                      alt=""
                      className="fund2-alert-ellipse-outer"
                    />
                    <img
                      src="./images/figma/ellipse-inner.svg"
                      alt=""
                      className="fund2-alert-ellipse-inner"
                    />

                    <div
                      className={`fund2-alert-circle-content ${currentAlert.titleOnTop ? 'title-top' : ''}`}
                    >
                      {currentAlert.titleOnTop && (
                        <h2 className="fund2-alert-title">{currentAlert.label}</h2>
                      )}
                      <img
                        src={currentAlert.illustration}
                        alt={currentAlert.label}
                        className={`fund2-alert-illustration ${currentAlert.roundedPillArt ? 'rounded-pill-art' : ''}`}
                      />
                      {!currentAlert.titleOnTop && (
                        <>
                          {currentAlert.subtitle && (
                            <span className="fund2-alert-subtitle">{currentAlert.subtitle}</span>
                          )}
                          <h2 className="fund2-alert-title">{currentAlert.label}</h2>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <button className="alert-close-btn" onClick={handleCloseAlert}>
                  <X size={22} /> Fechar Alerta
                </button>
              </div>
            </div>
          )}

          {/* Modals */}
          <ModalSenhaAdmin
            isOpen={isModalSenhaOpen}
            onClose={() => setIsModalSenhaOpen(false)}
            onSuccess={() => {
              setIsModalSenhaOpen(false);
              setIsAdminOpen(true);
            }}
          />

          {isAdminOpen && (
            <AdminAvisos
              data={panelData}
              onSaveData={(updated) => setPanelData(updated)}
              onClose={() => setIsAdminOpen(false)}
              onSimulateAlert={(alertKey) => triggerAlert(alertKey)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
