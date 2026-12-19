/* Leang-Leang: interaksi halaman.
   Lenis (smooth scroll) + GSAP/ScrollTrigger untuk gerak, sisanya JavaScript biasa. */
(() => {
    'use strict';

    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = matchMedia('(pointer: coarse)').matches;
    const motion = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
    const rp = (n) => 'Rp' + n.toLocaleString('id-ID');
    let lenis = null;

    /* ---------- Utilitas pemecah teks ---------- */
    function splitWords(el) {
        const text = el.textContent.trim();
        el.textContent = '';
        const sr = document.createElement('span');
        sr.className = 'sr-only';
        sr.textContent = text;
        el.appendChild(sr);
        return text.split(/\s+/).map((word, i, all) => {
            const outer = document.createElement('span');
            outer.setAttribute('aria-hidden', 'true');
            outer.className = 'inline-block overflow-hidden pb-[.2em] -mb-[.2em] align-top';
            const inner = document.createElement('span');
            inner.className = 'inline-block will-change-transform';
            inner.textContent = word;
            outer.appendChild(inner);
            el.appendChild(outer);
            if (i < all.length - 1) el.appendChild(document.createTextNode(' '));
            return inner;
        });
    }

    function splitChars(el) {
        const text = el.textContent.trim();
        el.textContent = '';
        return Array.from(text).map((ch) => {
            const outer = document.createElement('span');
            outer.className = 'inline-block overflow-hidden pb-[.2em] -mb-[.2em] align-top';
            const inner = document.createElement('span');
            inner.className = 'inline-block will-change-transform';
            inner.textContent = ch;
            outer.appendChild(inner);
            el.appendChild(outer);
            return inner;
        });
    }

    /* ---------- Tema ---------- */
    (function initTheme() {
        const root = document.documentElement;
        const btn = $('#theme-btn');
        const meta = $('meta[name="theme-color"]');
        const sync = () => {
            const dark = root.dataset.theme === 'gua';
            btn.setAttribute('aria-label', dark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap');
            if (meta) meta.setAttribute('content', dark ? '#0f1816' : '#120d0a');
        };
        
        let busy = false;
        btn.addEventListener('click', () => {
            const next = root.dataset.theme === 'gua' ? 'siang' : 'gua';
            const apply = () => {
                root.dataset.theme = next;
                try { localStorage.setItem('leang-theme', next); } catch (e) {}
                sync();
            };
            if (busy || reduce || typeof document.startViewTransition !== 'function') { apply(); return; }

            // Lingkaran melebar dari tombol sampai sudut layar terjauh
            const r = btn.getBoundingClientRect();
            const x = r.left + r.width / 2;
            const y = r.top + r.height / 2;
            const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

            busy = true;
            const vt = document.startViewTransition(apply);
            vt.ready.then(() => {
                root.animate(
                    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
                    { duration: 700, easing: 'cubic-bezier(.65, 0, .35, 1)', pseudoElement: '::view-transition-new(root)' }
                );
            }).catch(() => {});
            vt.finished.finally(() => { busy = false; });
        });
        sync();
    })();

    /* ---------- Status buka/tutup (WITA) ---------- */
    (function initStatus() {
        const update = () => {
            const parts = new Intl.DateTimeFormat('en-GB', {
                timeZone: 'Asia/Makassar', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
            }).formatToParts(new Date());
            const m = Number(parts.find((p) => p.type === 'hour').value) * 60
                + Number(parts.find((p) => p.type === 'minute').value);
            const open = m >= 450 && m < 1020;
            const text = open
                ? 'Buka sekarang, tutup pukul 17.00 WITA'
                : m < 450 ? 'Tutup, buka pukul 07.30 WITA' : 'Tutup, buka lagi besok pukul 07.30 WITA';
            $$('[data-open-text]').forEach((el) => { el.textContent = text; });
            $$('[data-open-dot]').forEach((el) => {
                el.classList.toggle('bg-success', open);
                el.classList.toggle('bg-error', !open);
            });
            const badge = $('#open-badge');
            badge.classList.toggle('badge-success', open);
            badge.classList.toggle('badge-error', !open);
        };
        update();
        setInterval(update, 60000);
    })();

    /* ---------- Lenis + GSAP ---------- */
    if (motion) {
        gsap.registerPlugin(ScrollTrigger);
        if (!reduce && typeof Lenis !== 'undefined') {
            lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
            lenis.on('scroll', ScrollTrigger.update);
            gsap.ticker.add((t) => lenis.raf(t * 1000));
            gsap.ticker.lagSmoothing(0);
        }
    }

    /* ---------- Layar loading: cap tangan dicap, lalu terbuka seperti cahaya ---------- */
    let playIntro = () => {};
    (() => {
        const root = document.documentElement;
        const loader = $('#loader');
        if (!loader || !root.classList.contains('has-loader')) return;

        const hand = $('[data-loader="hand"]', loader);
        const glow = $('[data-loader="glow"]', loader);
        const name = $('[data-loader="name"]', loader);
        const bar = $('[data-loader="bar"]', loader);
        const skip = $('[data-loader="skip"]', loader);
        const MIN = reduce ? 700 : 1700;
        const MAX = 5000;
        const wait = (ms) => new Promise((r) => setTimeout(r, ms));
        let done = false;
        let pulse = null;

        const finish = () => {
            root.classList.remove('has-loader');
            if (motion) ScrollTrigger.refresh();
            playIntro();
        };

        const onKey = (e) => { if (e.key === 'Escape') open(); };

        function open() {
            if (done) return;
            done = true;
            removeEventListener('keydown', onKey);
            if (pulse) pulse.kill();

            if (!motion) { finish(); return; }
            if (reduce) {
                gsap.to(loader, { opacity: 0, duration: 0.3, onComplete: finish });
                return;
            }

            // Garis penuh, teks memudar, lalu lubang cahaya melebar dari cap tangan
            gsap.to(bar, { scaleX: 1, duration: 0.25, ease: 'power1.out' });
            gsap.to($$('[data-loader="name"], [data-loader="track"], [data-loader="skip"]', loader), { opacity: 0, duration: 0.35, delay: 0.25 });

            const r = hand.getBoundingClientRect();
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            const max = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy)) + 4;
            const hole = { r: 0 };
            const mask = `radial-gradient(circle at ${cx}px ${cy}px, transparent var(--r), #000 calc(var(--r) + 1px))`;
            loader.style.setProperty('--r', '0px');
            loader.style.webkitMaskImage = mask;
            loader.style.maskImage = mask;

            gsap.to(hole, {
                r: max, duration: 1.1, delay: 0.3, ease: 'power2.in',
                onUpdate: () => loader.style.setProperty('--r', hole.r.toFixed(1) + 'px'),
                onComplete: finish,
            });
            gsap.delayedCall(0.6, playIntro);
        }

        // Muncul sekali masuk: cap tangan dicap, lalu menyala pelan
        if (motion && !reduce) {
            gsap.timeline({ defaults: { ease: 'power2.out' } })
                .to(glow, { opacity: 1, duration: 1.2 }, 0)
                .fromTo(hand, { opacity: 0, scale: 1.14 }, { opacity: 1, scale: 1, duration: 0.8 }, 0.15)
                .to(name, { opacity: 1, duration: 0.7 }, 0.6)
                .to(skip, { opacity: 1, duration: 0.6 }, 0.5);
            pulse = gsap.to(glow, { opacity: 0.7, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.4 });
            gsap.to(bar, { scaleX: 0.9, duration: MIN / 1000, ease: 'power1.out' });
        } else {
            [glow, hand, name, skip].forEach((el) => { el.style.opacity = '1'; });
            if (motion) gsap.set(bar, { scaleX: 0.9 });
            else bar.style.scale = '0.9 1';
        }

        // Selesai saat font dan halaman siap, dan minimal sudah tampil sebentar
        const loaded = new Promise((res) => {
            if (document.readyState === 'complete') res();
            else addEventListener('load', res, { once: true });
        });
        const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
        Promise.race([Promise.all([loaded, fonts, wait(MIN)]), wait(MAX)]).then(open);

        loader.addEventListener('click', open);
        addEventListener('keydown', onKey);
    })();

    const scrollToTarget = (target) => {
        if (lenis) lenis.scrollTo(target, { offset: -70, duration: 1.4 });
        else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    };

    document.addEventListener('click', (e) => {
        const a = e.target.closest('a[href^="#"]');
        if (!a || a.getAttribute('href').length < 2) return;
        const target = $(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        closeMenu();
        scrollToTarget(target);
    });
    $('#to-top').addEventListener('click', () => {
        if (lenis) lenis.scrollTo(0, { duration: 1.6 });
        else scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });

    /* ---------- Navbar: indikator geser, sembunyi saat scroll turun, menu mobile ---------- */
    const menu = $('#menu');
    const menuBtn = $('#menu-btn');
    let menuOpen = false;

    function openMenu() {
        menuOpen = true;
        menuBtn.setAttribute('aria-expanded', 'true');
        menuBtn.setAttribute('aria-label', 'Tutup menu');
        menuBtn.querySelector('use').setAttribute('href', '#i-close');
        menu.setAttribute('aria-hidden', 'false');
        if (lenis) lenis.stop();
        if (motion) {
            gsap.to(menu, { autoAlpha: 1, duration: 0.35, ease: 'power2.out' });
            gsap.fromTo($$('[data-menu-link]', menu), { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: 'power4.out', stagger: 0.06, delay: 0.1 });
        } else {
            menu.classList.remove('invisible', 'opacity-0');
        }
    }

    function closeMenu() {
        if (!menuOpen) return;
        menuOpen = false;
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.setAttribute('aria-label', 'Buka menu');
        menuBtn.querySelector('use').setAttribute('href', '#i-menu');
        menu.setAttribute('aria-hidden', 'true');
        if (lenis) lenis.start();
        if (motion) gsap.to(menu, { autoAlpha: 0, duration: 0.3, ease: 'power2.in' });
        else menu.classList.add('invisible', 'opacity-0');
    }

    menuBtn.addEventListener('click', () => (menuOpen ? closeMenu() : openMenu()));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

    (function initNav() {
        const nav = $('#nav');
        const ul = $('#nav-links');
        const pill = $('#nav-pill');
        const links = $$('a', ul);
        let current = null;

        // Pil dipasang tepat di kotak tautan, jadi teks selalu berada di tengah pil
        const place = (a) => {
            if (!a) { pill.style.opacity = '0'; return; }
            const li = a.parentElement;
            pill.style.width = li.offsetWidth + 'px';
            pill.style.transform = `translateX(${li.offsetLeft}px)`;
            pill.style.opacity = '1';
        };

        const setActive = (id) => {
            current = links.find((a) => a.getAttribute('href') === '#' + id) || null;
            links.forEach((a) => a.setAttribute('aria-current', a === current ? 'true' : 'false'));
            place(current);
        };

        links.forEach((a) => a.addEventListener('mouseenter', () => place(a)));
        ul.addEventListener('mouseleave', () => place(current));
        addEventListener('resize', () => place(current));

        const ids = links.map((a) => a.getAttribute('href').slice(1));
        const io = new IntersectionObserver((entries) => {
            entries.forEach((en) => { if (en.isIntersecting) setActive(en.target.id); });
        }, { rootMargin: '-45% 0px -50% 0px' });
        ids.forEach((id) => io.observe($('#' + id)));

        new IntersectionObserver(([en]) => { if (en.isIntersecting) setActive(null); }, { rootMargin: '-45% 0px -50% 0px' })
            .observe($('#beranda'));

        if (motion) {
            ScrollTrigger.create({
                start: 120,
                end: 'max',
                onUpdate: (self) => {
                    if (menuOpen) return;
                    gsap.to(nav, { yPercent: self.direction === 1 ? -140 : 0, duration: 0.45, ease: 'power3.out', overwrite: true });
                },
            });
        }
    })();

    /* ---------- Hero: obor, intro, parallax, cap tangan ---------- */
    (function initHero() {
        const hero = $('[data-hero]');
        const stamps = $('[data-stamps]', hero);
        const hint = $('[data-hint]', hero);
        if (coarse) hint.textContent = 'Sentuh dan geser untuk menerangi dinding gua. Ketuk untuk menempelkan cap tangan.';

        let w = 0;
        let h = 0;
        const measure = () => { const r = hero.getBoundingClientRect(); w = r.width; h = r.height; };
        measure();
        new ResizeObserver(measure).observe(hero);

        const cur = { x: w * (coarse ? 0.5 : 0.62), y: h * 0.4 };
        const tgt = { ...cur };
        let lastMove = -1e9;
        let running = false;
        let t0 = 0;
        const radius = () => Math.max(190, Math.min(360, Math.min(w, h) * 0.38));

        hero.addEventListener('pointermove', (e) => {
            const r = hero.getBoundingClientRect();
            tgt.x = e.clientX - r.left;
            tgt.y = e.clientY - r.top;
            lastMove = performance.now();
        }, { passive: true });

        function frame(now) {
            if (!running) return;
            if (!t0) t0 = now;
            const idle = now - lastMove > 2600;
            if (idle && !reduce) {
                const t = now * 0.001;
                tgt.x = w * (coarse ? 0.5 : 0.6) + Math.sin(t * 0.45) * w * 0.22;
                tgt.y = h * 0.4 + Math.sin(t * 0.63 + 1.2) * h * 0.14;
            }
            const k = idle ? 0.025 : 0.13;
            cur.x += (tgt.x - cur.x) * k;
            cur.y += (tgt.y - cur.y) * k;
            const p = reduce ? 1 : Math.min(1, (now - t0) / 1800);
            const grow = 1 - Math.pow(1 - p, 3);
            const flick = reduce ? 1 : 1 + Math.sin(now * 0.011) * 0.012 + Math.sin(now * 0.027) * 0.01;
            hero.style.setProperty('--tx', cur.x.toFixed(1) + 'px');
            hero.style.setProperty('--ty', cur.y.toFixed(1) + 'px');
            hero.style.setProperty('--tr', (radius() * grow * flick).toFixed(1) + 'px');
            requestAnimationFrame(frame);
        }

        // Hanya berjalan saat hero terlihat
        new IntersectionObserver(([en]) => {
            if (en.isIntersecting && !running) { running = true; requestAnimationFrame(frame); }
            else if (!en.isIntersecting) running = false;
        }).observe(hero);

        if (motion && !reduce) {
            const words = $$('[data-split]', hero).flatMap(splitWords);

            const intro = gsap.timeline({ paused: true });
            intro.from(words, { yPercent: 125, duration: 1.2, ease: 'power4.out', stagger: 0.12 }, 0.35)
                .from($$('[data-hero-fade]', hero), { autoAlpha: 0, y: 24, duration: 0.9, ease: 'power3.out', stagger: 0.14 }, 0.9);
            let played = false;
            playIntro = () => { if (!played) { played = true; intro.play(); } };
            if (!document.documentElement.classList.contains('has-loader')) playIntro();

            gsap.fromTo($$('[data-hero-img]', hero), { scale: 1.08, yPercent: 0 }, {
                scale: 1.2, yPercent: 9, ease: 'none',
                scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
            });
            gsap.to($('[data-hero-content]', hero), {
                yPercent: -10, autoAlpha: 0.15, ease: 'none',
                scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom 30%', scrub: true },
            });
        }

        // Klik atau ketuk: tempelkan cap tangan
        hero.addEventListener('pointerdown', (e) => {
            if (e.target.closest('a, button')) return;
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            const r = hero.getBoundingClientRect();
            const ns = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(ns, 'svg');
            const use = document.createElementNS(ns, 'use');
            use.setAttribute('href', '#hand-stencil');
            svg.setAttribute('viewBox', '0 0 140 170');
            svg.setAttribute('class', 'absolute h-auto overflow-visible text-[#d9663f] -translate-x-1/2 -translate-y-1/2');
            const size = 70 + Math.random() * 44;
            svg.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${size}px;rotate:${(Math.random() * 44 - 22).toFixed(1)}deg`;
            svg.appendChild(use);
            stamps.appendChild(svg);
            while (stamps.children.length > 10) stamps.firstElementChild.remove();
            if (motion) {
                gsap.fromTo(svg, { scale: 1.35, autoAlpha: 0 }, { scale: 1, autoAlpha: 0.92, duration: 0.32, ease: 'power3.out' });
                gsap.to(svg, { autoAlpha: 0, duration: 1.4, delay: 7, onComplete: () => svg.remove() });
            }
        });
    })();

    /* ---------- Marquee: jalan terus ke kiri ---------- */
    if (motion) {
        $$('[data-marquee]').forEach((root) => {
            const track = $('[data-marquee-track]', root);
            const group = $('[data-marquee-group]', root);
            const clone = group.cloneNode(true);
            clone.removeAttribute('data-marquee-group');
            track.appendChild(clone);
            const tween = gsap.fromTo(track, { xPercent: 0 }, {
                xPercent: -50,
                duration: 28,
                ease: 'none',
                repeat: -1,
            });
            if (reduce) tween.pause();
        });
    }

    /* ---------- Reveal teks, scrub kata, hitung angka, elemen melayang ---------- */
    if (motion && !reduce) {
        gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

        $$('[data-reveal]').forEach((el) => {
            const words = splitWords(el);
            gsap.from(words, {
                yPercent: 125, duration: 1, ease: 'power4.out', stagger: 0.05,
                scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            });
        });

        $$('[data-scrub]').forEach((el) => {
            const words = splitWords(el).map((inner) => inner.parentElement);
            words.forEach((o) => { o.classList.remove('overflow-hidden'); });
            gsap.fromTo(words, { opacity: 0.14 }, {
                opacity: 1, stagger: 0.1, ease: 'none',
                scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: true },
            });
        });

        gsap.set('[data-fade]', { autoAlpha: 0, y: 28 });
        ScrollTrigger.batch('[data-fade]', {
            start: 'top 92%',
            once: true,
            onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1 }),
        });

        $$('[data-count]').forEach((el) => {
            const to = Number(el.dataset.count);
            const o = { v: 0 };
            el.textContent = '0';
            gsap.to(o, {
                v: to, duration: 1.6, ease: 'power3.out',
                onUpdate: () => { el.textContent = Math.round(o.v); },
                scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            });
        });

        $$('[data-float]').forEach((el) => {
            gsap.to(el, { y: '+=16', rotation: '+=5', duration: 3 + Math.random() * 2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
            gsap.to(el, {
                yPercent: Number(el.dataset.speed || 0), ease: 'none',
                scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
            });
        });

        $$('[data-magnet]').forEach((el) => {
            if (coarse) return;
            const qx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
            const qy = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
            el.addEventListener('pointermove', (e) => {
                const r = el.getBoundingClientRect();
                qx((e.clientX - r.left - r.width / 2) * 0.28);
                qy((e.clientY - r.top - r.height / 2) * 0.28);
            });
            el.addEventListener('pointerleave', () => { qx(0); qy(0); });
        });

        // Wordmark footer: huruf naik satu per satu
        const wm = $('[data-wordmark]');
        const chars = splitChars(wm);
        gsap.from(chars, {
            yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.05,
            scrollTrigger: { trigger: wm, start: 'top 95%', once: true },
        });
    } else {
        $$('[data-count]').forEach((el) => { el.textContent = el.dataset.count; });
    }

    /* ---------- Galeri: geser horizontal terkunci saat scroll ---------- */
    (function initGallery() {
        const pin = $('[data-pin]');
        const track = $('[data-track]');
        const bar = $('[data-gal-bar]');
        const count = $('[data-gal-count]');
        const figs = $$('[data-photo]', track);
        const photos = figs.map((f) => ({
            src: $('img', f).getAttribute('src'),
            alt: $('img', f).alt,
            title: $('h3', f).textContent,
            desc: $('p', f).textContent,
        }));

        // Foto yang belum ada diganti kotak penanda
        figs.forEach((f) => {
            const img = $('img', f);
            const mark = () => f.setAttribute('data-missing', '');
            if (img.complete && img.naturalWidth === 0) mark();
            img.addEventListener('error', mark);
        });

        if (motion) {
            const mm = gsap.matchMedia();
            mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
                const dist = () => Math.max(0, track.scrollWidth - innerWidth);
                gsap.to(track, {
                    x: () => -dist(),
                    ease: 'none',
                    scrollTrigger: {
                        trigger: pin,
                        pin: true,
                        start: 'top top',
                        end: () => '+=' + dist(),
                        scrub: 0.6,
                        invalidateOnRefresh: true,
                        anticipatePin: 1,
                        onUpdate: (self) => {
                            gsap.set(bar, { scaleX: self.progress });
                            count.textContent = String(Math.min(photos.length, Math.floor(self.progress * photos.length) + 1)).padStart(2, '0');
                        },
                    },
                });
            });
            mm.add('(min-width: 768px) and (prefers-reduced-motion: reduce)', () => {
                track.classList.add('overflow-x-auto!');
                return () => track.classList.remove('overflow-x-auto!');
            });
        }

        // Lightbox
        const dlg = $('#lightbox');
        const img = $('#lb-img');
        const miss = $('#lb-missing');
        let idx = 0;
        const show = (i) => {
            idx = (i + photos.length) % photos.length;
            const d = photos[idx];
            miss.hidden = true;
            img.hidden = false;
            img.src = d.src;
            img.alt = d.alt;
            $('#lb-title').textContent = d.title;
            $('#lb-desc').textContent = d.desc;
        };
        img.addEventListener('error', () => {
            img.hidden = true;
            miss.hidden = false;
            miss.textContent = 'Foto belum ditemukan. Letakkan di ' + photos[idx].src;
        });
        $$('button', track).forEach((b, i) => b.addEventListener('click', () => {
            show(i);
            if (lenis) lenis.stop();
            dlg.showModal();
        }));
        dlg.addEventListener('close', () => { if (lenis) lenis.start(); });
        $('#lb-prev').addEventListener('click', () => show(idx - 1));
        $('#lb-next').addEventListener('click', () => show(idx + 1));
        dlg.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowLeft') show(idx - 1);
            if (e.key === 'ArrowRight') show(idx + 1);
        });
    })();

    /* ---------- Aktivitas: kartu bertumpuk mengecil saat tertimpa ---------- */
    if (motion && !reduce) {
        const cards = $$('[data-stack]');
        cards.forEach((card, i) => {
            const next = cards[i + 1];
            if (!next) return;
            const shade = document.createElement('span');
            shade.setAttribute('aria-hidden', 'true');
            shade.style.cssText = 'position:absolute;inset:0;border-radius:inherit;background:#000;opacity:0;pointer-events:none';
            card.appendChild(shade);
            const trigger = { trigger: next, start: 'top 85%', end: 'top 30%', scrub: true };
            gsap.to(card, { scale: 0.93, ease: 'none', scrollTrigger: trigger });
            gsap.to(shade, { opacity: 0.25, ease: 'none', scrollTrigger: trigger });
        });
    }

    /* ---------- Rute: pilih titik berangkat ---------- */
    (function initRoute() {
        const base = $('#route-base');
        const live = $('#route-live');
        const total = base.getTotalLength();
        const at = { kota: 0, bandara: 0.36, tujuan: 1 };
        const nodes = { kota: $('#node-kota'), bandara: $('#node-bandara'), tujuan: $('#node-tujuan') };
        Object.keys(nodes).forEach((k) => {
            const p = base.getPointAtLength(at[k] * total);
            nodes[k].setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
        });
        const info = {
            bandara: { time: '45 menit', via: 'Perjalanan darat via Jl. Poros Maros-Bone.' },
            kota: { time: '1 - 1,5 jam', via: 'Menggunakan kendaraan roda dua maupun roda empat.' },
        };
        const draw = (from, len) => {
            live.style.strokeDashoffset = String(-from);
            live.style.strokeDasharray = `${len} 2`;
        };
        let tween = null;
        const select = (key) => {
            const s = at[key];
            nodes.kota.dataset.active = String(key === 'kota');
            nodes.bandara.dataset.active = String(key === 'bandara');
            $('#route-time').textContent = info[key].time;
            $('#route-via').textContent = info[key].via;
            if (tween) tween.kill();
            if (motion && !reduce) {
                const o = { len: 0 };
                draw(s, 0);
                tween = gsap.to(o, { len: 1 - s, duration: 1.1, ease: 'power3.out', onUpdate: () => draw(s, o.len) });
            } else {
                draw(s, 1 - s);
            }
        };
        $$('input[name="asal"]').forEach((r) => r.addEventListener('change', () => select(r.value)));
        select($('input[name="asal"]:checked').value);
    })();

    /* ---------- Kalkulator biaya ---------- */
    (function initCalc() {
        const rows = $$('.calc-row');
        const out = $('#total');
        let shown = 0;
        let raf = 0;
        const count = (r) => Number($('.stepper-val', r).textContent);
        const sum = () => rows.reduce((s, r) => s + Number(r.dataset.price) * count(r), 0);
        const tween = (to) => {
            cancelAnimationFrame(raf);
            if (reduce) { shown = to; out.textContent = rp(to); return; }
            const from = shown;
            const t0 = performance.now();
            const tick = (now) => {
                const p = Math.min(1, (now - t0) / 350);
                shown = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
                out.textContent = rp(shown);
                if (p < 1) raf = requestAnimationFrame(tick);
            };
            raf = requestAnimationFrame(tick);
        };
        const sync = () => {
            rows.forEach((r) => {
                $('[data-step="-1"]', r).disabled = count(r) <= 0;
                $('[data-step="1"]', r).disabled = count(r) >= 99;
            });
            tween(sum());
        };
        $('#calc').addEventListener('click', (e) => {
            const b = e.target.closest('[data-step]');
            if (!b) return;
            const r = b.closest('.calc-row');
            $('.stepper-val', r).textContent = Math.min(99, Math.max(0, count(r) + Number(b.dataset.step)));
            sync();
        });
        $('#calc-reset').addEventListener('click', () => {
            rows.forEach((r) => { $('.stepper-val', r).textContent = r.dataset.default; });
            sync();
        });
        shown = sum();
        out.textContent = rp(shown);
        sync();
    })();

    /* ---------- Video 9:16 ---------- */
    (function initVideo() {
        const video = $('#tour');
        const phone = $('#phone');
        $('#play-btn').addEventListener('click', () => { video.play().catch(() => {}); });
        video.addEventListener('play', () => phone.setAttribute('data-playing', ''));
        video.addEventListener('ended', () => phone.removeAttribute('data-playing'));
        $('source', video).addEventListener('error', () => phone.setAttribute('data-missing', ''));
        new IntersectionObserver(([en]) => { if (!en.isIntersecting && !video.paused) video.pause(); }, { threshold: 0.2 }).observe(phone);
        if (motion && !reduce) {
            gsap.from(phone, {
                scale: 0.82, rotate: 6, y: 70, autoAlpha: 0, ease: 'none',
                scrollTrigger: { trigger: phone, start: 'top 90%', end: 'top 45%', scrub: true },
            });
        }
    })();

    /* ---------- Form ulasan ---------- */
    (function initForm() {
        const form = $('#ulasan');
        const done = $('#sukses');
        const msg = $('#pesan');
        const cnt = $('#hitung-pesan');
        $('#tanggal').max = new Date().toISOString().slice(0, 10);
        msg.addEventListener('input', () => { cnt.textContent = msg.value.length + '/500'; });
        form.addEventListener('input', (e) => {
            if (e.target.hasAttribute('aria-invalid') && e.target.checkValidity()) e.target.removeAttribute('aria-invalid');
        });
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const fields = Array.from(form.elements).filter((el) => el.willValidate);
            const bad = fields.filter((el) => !el.checkValidity());
            fields.forEach((el) => el.removeAttribute('aria-invalid'));
            if (bad.length) {
                bad.forEach((el) => el.setAttribute('aria-invalid', 'true'));
                bad[0].focus();
                return;
            }
            $('#sukses-nama').textContent = form.elements.nama.value.trim();
            form.hidden = true;
            done.hidden = false;
            done.focus();
            if (motion && !reduce) gsap.fromTo('#sukses-cap', { scale: 1.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.6, ease: 'back.out(1.6)' });
            if (lenis) lenis.resize();
        });
        $('#tulis-lagi').addEventListener('click', () => {
            form.reset();
            cnt.textContent = '0/500';
            done.hidden = true;
            form.hidden = false;
            form.elements.nama.focus();
            if (lenis) lenis.resize();
        });
    })();

    /* ---------- Hitung ulang posisi setelah font dan gambar siap ---------- */
    if (motion) {
        addEventListener('load', () => ScrollTrigger.refresh());
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
    }
})();
