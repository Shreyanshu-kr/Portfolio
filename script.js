'use strict';

const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
const header = document.querySelector('.site-header');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function setTheme(theme) {
  root.dataset.theme = theme;
  if (themeToggle) themeToggle.setAttribute('aria-pressed', String(theme === 'light'));
  try { localStorage.setItem('portfolio-theme', theme); } catch (_) {}
}
if (themeToggle) {
  themeToggle.setAttribute('aria-pressed', String(root.dataset.theme === 'light'));
  themeToggle.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));
}

function closeMenu() {
  if (!menuToggle || !navLinks) return;
  navLinks.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
}
if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const open = menuToggle.getAttribute('aria-expanded') !== 'true';
    navLinks.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  navLinks.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
  document.addEventListener('click', event => {
    if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  });
}

let lastScroll = 0;
function onScroll() {
  const y = window.scrollY || 0;
  if (header) header.classList.toggle('scrolled', y > 12);
  lastScroll = y;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

const revealNodes = document.querySelectorAll('.project, .stack-card, .timeline-entry, .about-copy, .about-grid h2, .section-heading, .proof-strip > div');
if ('IntersectionObserver' in window && !reduceMotion) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  revealNodes.forEach(node => { node.classList.add('reveal'); observer.observe(node); });
} else {
  revealNodes.forEach(node => node.classList.add('is-visible'));
}

const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());

const form = document.getElementById('contactForm');
const feedback = document.getElementById('formFeedback');
const submit = document.getElementById('submitBtn');
if (form && feedback && submit) {
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const original = submit.innerHTML;
    submit.disabled = true;
    submit.textContent = 'Sending…';
    feedback.textContent = '';
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });
      if (!response.ok) throw new Error('The message could not be sent. Please try again or email me directly.');
      form.reset();
      feedback.textContent = 'Thanks — your message has been sent.';
    } catch (error) {
      feedback.textContent = error.message || 'Something went wrong. Please email me directly.';
    } finally {
      submit.disabled = false;
      submit.innerHTML = original;
    }
  });
}

/* A lightweight, optional Three.js hero accent. The CSS composition remains
   complete if WebGL, the CDN, or the browser does not support this effect. */
async function initHeroScene() {
  const canvas = document.getElementById('heroCanvas');
  const host = document.querySelector('.hero-art');
  if (!canvas || !host || reduceMotion) return;
  if (!('WebGLRenderingContext' in window)) return;
  try {
    const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js');
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, host.clientWidth / host.clientHeight, 0.1, 100);
    camera.position.z = 7;
    const geometry = new THREE.IcosahedronGeometry(1.22, 2);
    const material = new THREE.MeshBasicMaterial({
      color: root.dataset.theme === 'light' ? 0x789d32 : 0xc8f169,
      wireframe: true,
      transparent: true,
      opacity: 0.19
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
    const ringGeometry = new THREE.TorusGeometry(1.65, 0.006, 4, 120);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: root.dataset.theme === 'light' ? 0x789d32 : 0xc8f169,
      transparent: true,
      opacity: 0.35
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = 1.1;
    ring.rotation.y = 0.4;
    scene.add(ring);
    let frame = 0;
    let active = true;
    const render = () => {
      if (!active || document.hidden) return;
      frame += 0.003;
      mesh.rotation.x = frame * 0.8;
      mesh.rotation.y = frame;
      ring.rotation.z = -frame * 0.5;
      renderer.render(scene, camera);
      requestAnimationFrame(render);
    };
    const resize = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) render();
    });
    render();
    window.addEventListener('pagehide', () => {
      active = false;
      resizeObserver.disconnect();
      geometry.dispose();
      material.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
      renderer.dispose();
    }, { once: true });
  } catch (_) {
    /* Decorative effect is optional; keep the static composition. */
  }
}
if ('requestIdleCallback' in window) {
  requestIdleCallback(() => initHeroScene(), { timeout: 1800 });
} else {
  window.addEventListener('load', () => setTimeout(initHeroScene, 500), { once: true });
}
