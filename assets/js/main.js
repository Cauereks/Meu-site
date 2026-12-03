// Atualiza ano do rodapé
const yearEl = document.getElementById('year');
const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Menu mobile Animado
const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

if (menuToggle && nav) {
  nav.style.display = '';

  menuToggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('nav--open');
    menuToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      if (window.innerWidth <= 900) {
        nav.classList.remove('nav--open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Abrir menu');
      }
    });
  });
}

// Scroll suave
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const id = link.getAttribute('href');
    if (id && id.length > 1) {
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({
          behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    }
  });
});

/* ===== Destaque da seção ativa na navegação ===== */
const navSectionLinks = [...document.querySelectorAll('.nav a[href^="#"]')];
const visibleNavTargets = new Map();
let preferredNavTarget = 'inicio';

function setActiveNavLink(targetId) {
  navSectionLinks.forEach(link => {
    const isActive = link.getAttribute('href') === `#${targetId}`;
    link.classList.toggle('is-active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

navSectionLinks.forEach(link => {
  link.addEventListener('click', () => {
    preferredNavTarget = link.getAttribute('href').slice(1);
    setActiveNavLink(preferredNavTarget);
  });
});

const navTargets = navSectionLinks
  .map(link => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

if (navTargets.length) {
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        visibleNavTargets.set(entry.target.id, entry.intersectionRatio);
      } else {
        visibleNavTargets.delete(entry.target.id);
      }
    });

    if (!visibleNavTargets.size) return;

    const highestRatio = Math.max(...visibleNavTargets.values());
    const candidates = [...visibleNavTargets]
      .filter(([, ratio]) => Math.abs(ratio - highestRatio) < 0.01)
      .map(([id]) => id);
    const activeTarget = candidates.includes(preferredNavTarget)
      ? preferredNavTarget
      : candidates[0];

    preferredNavTarget = activeTarget;
    setActiveNavLink(activeTarget);
  }, {
    rootMargin: '-15% 0px -45% 0px',
    threshold: [0, 0.1, 0.25, 0.5, 0.75, 1],
  });

  navTargets.forEach(target => navObserver.observe(target));
  setActiveNavLink(preferredNavTarget);
}

/* ===== Funcionalidade: Copiar Mira CS2 e Valorant ===== */
function setupCopyButton(btnId, codeId, feedbackId) {
  const btn = document.getElementById(btnId);
  const code = document.getElementById(codeId);
  const feedback = document.getElementById(feedbackId);

  if (btn && code && feedback) {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent.trim());
        feedback.textContent = "✓ Código da mira copiado!";
        feedback.style.color = "#10b981"; // Verde
        feedback.classList.add('show');

        setTimeout(() => feedback.classList.remove('show'), 2500);
      } catch (err) {
        feedback.textContent = "Erro ao copiar.";
        feedback.style.color = "#ef4444"; // Vermelho
        feedback.classList.add('show');
      }
    });
  }
}

setupCopyButton('btn-copy-crosshair', 'cs2wb-crosshair', 'cs2wb-feedback');
setupCopyButton('btn-copy-val', 'val-crosshair', 'val-feedback');

/* ===== Integração com Lanyard (Discord Status via WebSocket) ===== */
const DISCORD_ID = '310952599757127681';

const iconDesktop = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>`;
const iconMobile  = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>`;
const iconWeb     = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`;

function applyDiscordData(data) {
  if (!data) return;

  const pfp          = document.getElementById('ds-pfp');
  const decorationEl = document.getElementById('ds-decoration');
  const indicator    = document.getElementById('ds-indicator');
  const nameEl       = document.getElementById('ds-name');
  const activityEl   = document.getElementById('ds-activity');
  const devicesEl    = document.getElementById('ds-devices');

  const deviceIcons = [];
  if (data.active_on_discord_desktop) deviceIcons.push(iconDesktop);
  if (data.active_on_discord_mobile)  deviceIcons.push(iconMobile);
  if (data.active_on_discord_web)     deviceIcons.push(iconWeb);
  devicesEl.innerHTML = deviceIcons.join('');

  if (data.discord_user.avatar) {
    const isAnimated = data.discord_user.avatar.startsWith('a_');
    pfp.src = `https://cdn.discordapp.com/avatars/${DISCORD_ID}/${data.discord_user.avatar}.${isAnimated ? 'gif' : 'png'}?size=128`;
    pfp.style.display = 'block';
  }

  if (data.discord_user.avatar_decoration_data) {
    decorationEl.src = `https://cdn.discordapp.com/avatar-decoration-presets/${data.discord_user.avatar_decoration_data.asset}.png?size=128`;
    decorationEl.style.display = 'block';
  } else {
    decorationEl.style.display = 'none';
  }

  nameEl.textContent = data.discord_user.display_name || data.discord_user.username;
  indicator.className = `ds-indicator ${data.discord_status}`;

  const isListeningToSpotify = Boolean(data.listening_to_spotify && data.spotify);
  let activityText = 'Apenas cochilando';
  if (isListeningToSpotify) {
    activityText = `Ouvindo: ${data.spotify.artist} - ${data.spotify.song}`;
  } else if (data.activities && data.activities.length > 0) {
    const main = data.activities.find(a => a.type !== 4);
    if (main) {
      const n = main.name.toLowerCase();
      activityText = (n.includes('code') || n.includes('visual studio'))
        ? `Codando em: ${main.name}`
        : `Jogando: ${main.name}`;
    } else {
      const custom = data.activities.find(a => a.type === 4);
      if (custom && custom.state) activityText = custom.state;
    }
  } else if (data.discord_status === 'offline') {
    activityText = 'Offline no momento';
  }

  activityEl.textContent = activityText;
  window.dispatchEvent(new CustomEvent('discord-presence-updated', {
    detail: { isListeningToSpotify },
  }));
}

(function connectLanyard() {
  let heartbeatInterval;
  let reconnectTimeout;
  let unavailableTimeout;
  let reconnectAttempts = 0;

  function showUnavailableStatus() {
    const nameEl = document.getElementById('ds-name');
    const activityEl = document.getElementById('ds-activity');
    const indicator = document.getElementById('ds-indicator');
    const devicesEl = document.getElementById('ds-devices');

    if (nameEl) nameEl.textContent = 'Status indisponível';
    if (activityEl) activityEl.textContent = 'Não foi possível conectar ao Discord';
    if (indicator) indicator.className = 'ds-indicator offline';
    if (devicesEl) devicesEl.replaceChildren();
    window.dispatchEvent(new CustomEvent('discord-presence-updated', {
      detail: { isListeningToSpotify: false },
    }));
  }

  function scheduleUnavailableStatus() {
    clearTimeout(unavailableTimeout);
    unavailableTimeout = setTimeout(showUnavailableStatus, 6000);
  }

  function connect() {
    const ws = new WebSocket('wss://api.lanyard.rest/socket');

    ws.addEventListener('message', (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }

      if (msg.op === 1) {
        clearInterval(heartbeatInterval);
        heartbeatInterval = setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ op: 3 }));
        }, msg.d.heartbeat_interval);
        ws.send(JSON.stringify({ op: 2, d: { subscribe_to_id: DISCORD_ID } }));
      }
      if (msg.op === 0 && (msg.t === 'INIT_STATE' || msg.t === 'PRESENCE_UPDATE')) {
        clearTimeout(unavailableTimeout);
        reconnectAttempts = 0;
        applyDiscordData(msg.d);
      }
    });

    ws.addEventListener('close', () => {
      clearInterval(heartbeatInterval);
      scheduleUnavailableStatus();

      const reconnectDelay = Math.min(1000 * (2 ** reconnectAttempts), 30000);
      reconnectAttempts += 1;
      clearTimeout(reconnectTimeout);
      reconnectTimeout = setTimeout(connect, reconnectDelay);
    });

    ws.addEventListener('error', () => ws.close());
  }

  scheduleUnavailableStatus();
  connect();
})();


/* ====================================================================== */
/* ===== ENGINE DE NEVE AVANÇADA (Física Interativa + Parallax 3D) ====== */
/* ====================================================================== */
(function advancedSnowEffect() {
  const canvas = document.getElementById('snow');
  if (!canvas) return;
  if (reducedMotionQuery.matches) {
    canvas.hidden = true;
    return;
  }
  const ctx = canvas.getContext('2d');

  let width, height;
  let flakes = [];
  let isPlaying = true;
  let animationId;

  // Variáveis para interação do mouse
  let mouse = { x: -1000, y: -1000, radius: 150 };

  // Rastrear posição do mouse na tela
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  // Tira o "campo de força" quando o mouse sai da tela
  window.addEventListener('mouseout', () => {
    mouse.x = -1000;
    mouse.y = -1000;
  });

  class Snowflake {
    constructor() {
      this.init();
      // Espalha a neve por toda a tela no carregamento inicial
      this.y = Math.random() * height;
    }

    init() {
      // Eixo Z determina a profundidade (Parallax). 1 é perto, 3 é fundo.
      this.z = Math.random() * 2 + 0.5;

      this.x = Math.random() * width;
      this.y = -(Math.random() * 50) - 10; // Começa um pouco acima do canvas

      // Velocidade base (vetores)
      this.vx = (Math.random() - 0.5) * 0.5; // Vento lateral natural
      this.vy = (Math.random() * 1.5 + 0.5) / this.z; // Velocidade de queda baseada no Z

      // Tamanho baseado na profundidade (flocos mais próximos são maiores)
      this.radius = (Math.random() * 2.5 + 1.5) / this.z;

      // Oscilação orgânica (como uma folha caindo)
      this.wobble = Math.random() * Math.PI * 2;
      this.wobbleSpeed = Math.random() * 0.05 + 0.01;
    }

    update() {
      // Movimento natural de balanço lateral
      this.wobble += this.wobbleSpeed;
      const sway = Math.sin(this.wobble) * (0.5 / this.z);

      // --- Interação Magnética com o Mouse ---
      let dx = this.x - mouse.x;
      let dy = this.y - mouse.y;
      let distance = Math.sqrt(dx * dx + dy * dy);

      // Se o floco estiver dentro do raio de interação do mouse
      if (distance < mouse.radius) {
        // Força diminui quanto mais longe do centro do mouse
        let forceDirectionX = dx / distance;
        let forceDirectionY = dy / distance;
        let force = (mouse.radius - distance) / mouse.radius;

        // Aplica a força na velocidade (vetores)
        this.vx += forceDirectionX * force * 0.8;
        this.vy += forceDirectionY * force * 0.8;
      }

      // Atrito do ar (Friction) para fazer a neve suavizar após ser empurrada
      this.vx *= 0.95;

      // Limite de velocidade de queda para voltar ao normal depois da repulsão
      const maxVy = (3 / this.z);
      if (this.vy < maxVy) {
        this.vy += 0.03; // Gravidade puxando de volta
      } else if (this.vy > maxVy) {
        this.vy *= 0.95; // Resistência do ar freando a queda livre
      }

      // Atualiza as posições reais do floco
      this.x += this.vx + sway;
      this.y += this.vy;

      // Se saiu da tela, recicla o floco
      if (this.y > height + this.radius || this.x < -50 || this.x > width + 50) {
        this.init();
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);

      // Opacidade dinâmica: flocos ao fundo são mais transparentes
      const opacity = Math.max(0.2, 1 - (this.z / 3.5));

      // Cor com base no tema (pode ajustar para ficar mais azulado se quiser)
      ctx.fillStyle = `rgba(200, 220, 255, ${opacity})`;
      ctx.fill();
    }
  }

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;

    // Otimização Mobile vs Desktop
    const isMobile = window.innerWidth < 768;
    const flakeCount = isMobile ? 60 : 250; // Quantidade de flocos

    // Ajusta o array sem ter que recriar tudo se a tela for apenas redimensionada
    if (flakes.length !== flakeCount) {
      flakes = Array.from({ length: flakeCount }, () => new Snowflake());
    }
  }

  function update() {
    if (!isPlaying) return;

    // Limpa o quadro anterior antes de redesenhar os flocos
    ctx.clearRect(0, 0, width, height);

    for (const flake of flakes) {
      flake.update();
      flake.draw();
    }

    animationId = requestAnimationFrame(update);
  }

  window.addEventListener('resize', resize);
  resize();
  update();

  // Performance: Pausa a animação se o usuário rolar para longe do topo 
  // (Pode ajustar caso queira a neve rolando na página inteira)
  const heroSection = document.getElementById('inicio');
  if (heroSection) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          canvas.style.opacity = '1';
          if (!isPlaying) {
            isPlaying = true;
            update();
          }
        } else {
          canvas.style.opacity = '0';
          isPlaying = false;
          cancelAnimationFrame(animationId);
        }
      });
    }, { threshold: 0 });
    observer.observe(heroSection);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      isPlaying = false;
      cancelAnimationFrame(animationId);
    } else {
      if (heroSection) {
        const rect = heroSection.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom >= 0) {
          isPlaying = true;
          update();
        }
      } else {
        isPlaying = true;
        update();
      }
    }
  });
})();

/* ===== Otimização de Vídeos (Play/Pause no Scroll) ===== */
const optimizeVideos = () => {
  const allVideos = document.querySelectorAll('video');
  const saveDataEnabled = navigator.connection?.saveData === true;
  const isMobileViewport = window.matchMedia('(max-width: 767px)').matches;
  const shouldLoadVideos = !reducedMotionQuery.matches && !saveDataEnabled && !isMobileViewport;

  if (!shouldLoadVideos) {
    allVideos.forEach(video => video.pause());
    return;
  }

  const videoObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const video = entry.target;
        if (video.dataset.loaded !== 'true') {
          video.querySelectorAll('source[data-src]').forEach(source => {
            source.src = source.dataset.src;
          });
          video.dataset.loaded = 'true';
          video.load();
        }
        video.play().catch(() => {});
      } else {
        entry.target.pause();
      }
    });
  }, { threshold: 0.1 });

  allVideos.forEach(video => videoObserver.observe(video));
};

document.addEventListener('DOMContentLoaded', optimizeVideos);

/* ===== Alternador de Tema (Dark/Light) ===== */
const themeToggleBtn = document.getElementById('theme-toggle');

if (themeToggleBtn) {
  themeToggleBtn.addEventListener('click', () => {
    let theme = document.documentElement.getAttribute('data-theme');
    let targetTheme = theme === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', targetTheme);
    localStorage.setItem('theme', targetTheme);
  });
}
