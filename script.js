(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* ---------- Hero name: split letters for staggered reveal ---------- */
    document.querySelectorAll('[data-split]').forEach(el => {
        const text = el.textContent;
        el.textContent = '';
        [...text].forEach((ch, i) => {
            const span = document.createElement('span');
            span.className = 'ch';
            span.style.setProperty('--i', i);
            span.textContent = ch;
            el.appendChild(span);
        });
    });
    requestAnimationFrame(() => setTimeout(() => {
        document.querySelector('.hero-name')?.classList.add('go');
    }, 120));

    /* ---------- Typewriter roles ---------- */
    const typed = document.getElementById('typed');
    const roles = ['GenAI Engineer', 'LLM Application Builder', 'Data Scientist', 'Guardrails & Evaluation'];
    if (typed) {
        if (reduceMotion) {
            typed.textContent = roles[0];
        } else {
            let r = 0, c = 0, deleting = false;
            const tick = () => {
                const word = roles[r];
                if (!deleting) {
                    c++;
                    typed.textContent = word.slice(0, c);
                    if (c === word.length) { deleting = true; return setTimeout(tick, 1800); }
                    return setTimeout(tick, 70);
                }
                c--;
                typed.textContent = word.slice(0, c);
                if (c === 0) { deleting = false; r = (r + 1) % roles.length; return setTimeout(tick, 350); }
                setTimeout(tick, 35);
            };
            setTimeout(tick, 700);
        }
    }

    /* ---------- Hero canvas: neural particle network ---------- */
    const canvas = document.querySelector('.hero-canvas');
    if (canvas && !reduceMotion) {
        const ctx = canvas.getContext('2d');
        let w, h, dpr, nodes = [];
        const mouse = { x: -9999, y: -9999 };
        let visible = true;

        const resize = () => {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = canvas.clientWidth; h = canvas.clientHeight;
            canvas.width = w * dpr; canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.min(90, Math.floor((w * h) / 16000));
            nodes = Array.from({ length: count }, () => ({
                x: Math.random() * w, y: Math.random() * h,
                vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
                r: Math.random() * 1.6 + .6
            }));
        };

        const draw = () => {
            if (!visible) { requestAnimationFrame(draw); return; }
            ctx.clearRect(0, 0, w, h);
            for (const n of nodes) {
                n.x += n.vx; n.y += n.vy;
                if (n.x < 0 || n.x > w) n.vx *= -1;
                if (n.y < 0 || n.y > h) n.vy *= -1;
                const dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy);
                if (d < 130) { n.x += dx / d * 1.6; n.y += dy / d * 1.6; }
            }
            const maxD = 150;
            for (let i = 0; i < nodes.length; i++) {
                const a = nodes[i];
                for (let j = i + 1; j < nodes.length; j++) {
                    const b = nodes[j];
                    const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
                    if (d < maxD) {
                        ctx.strokeStyle = `rgba(45,226,196,${(1 - d / maxD) * .22})`;
                        ctx.lineWidth = 1;
                        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                    }
                }
            }
            for (const n of nodes) {
                ctx.beginPath();
                ctx.fillStyle = 'rgba(180,160,255,.85)';
                ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
                ctx.fill();
            }
            requestAnimationFrame(draw);
        };

        resize();
        window.addEventListener('resize', resize);
        const hero = document.getElementById('home');
        canvas.parentElement && hero.addEventListener('mousemove', e => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left; mouse.y = e.clientY - rect.top;
        });
        hero.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });
        new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(hero);
        draw();
    }

    /* ---------- Scroll reveal + timeline ---------- */
    const revealIO = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('in');
            if (entry.target.classList.contains('stat')) startCounter(entry.target);
            revealIO.unobserve(entry.target);
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal, .timeline, .stat').forEach(el => {
        if (el.classList.contains('stat')) el.classList.add('reveal');
        revealIO.observe(el);
    });

    /* ---------- Counters ---------- */
    function startCounter(stat) {
        const num = stat.querySelector('[data-count]');
        if (!num || num.dataset.done) return;
        num.dataset.done = '1';
        const target = parseInt(num.dataset.count, 10);
        if (reduceMotion) { num.textContent = target; return; }
        const dur = 1600, start = performance.now();
        const step = now => {
            const p = Math.min((now - start) / dur, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            num.textContent = Math.round(target * eased);
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }

    /* ---------- Active nav link + nav scroll state ---------- */
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    const navIO = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${entry.target.id}`));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => navIO.observe(s));

    const header = document.querySelector('.main-header');
    const progress = document.querySelector('.scroll-progress');
    const onScroll = () => {
        const y = window.scrollY;
        header.style.background = y > 40 ? 'rgba(7,7,13,.82)' : 'rgba(7,7,13,.55)';
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- Mobile menu ---------- */
    const toggle = document.querySelector('.menu-toggle');
    const menu = document.getElementById('nav-links');
    const setMenu = open => {
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        menu.classList.toggle('open', open);
    };
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));

    /* ---------- Pointer effects (desktop only) ---------- */
    if (finePointer && !reduceMotion) {
        document.body.classList.add('has-cursor');
        const dot = document.querySelector('.cursor');
        let cx = 0, cy = 0, tx = 0, ty = 0;
        window.addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; }, { passive: true });
        const loop = () => {
            cx += (tx - cx) * .22; cy += (ty - cy) * .22;
            dot.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
            requestAnimationFrame(loop);
        };
        loop();
        document.querySelectorAll('a, button').forEach(el => {
            el.addEventListener('mouseenter', () => dot.classList.add('hover'));
            el.addEventListener('mouseleave', () => dot.classList.remove('hover'));
        });

        // Magnetic buttons
        document.querySelectorAll('.magnetic').forEach(btn => {
            btn.addEventListener('mousemove', e => {
                const r = btn.getBoundingClientRect();
                const x = (e.clientX - r.left - r.width / 2) * .25;
                const y = (e.clientY - r.top - r.height / 2) * .35;
                btn.style.transform = `translate(${x}px, ${y}px)`;
            });
            btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
        });

        // 3D tilt on project cards and the hero photo
        document.querySelectorAll('.tilt').forEach(card => {
            card.addEventListener('mousemove', e => {
                const r = card.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width - .5;
                const py = (e.clientY - r.top) / r.height - .5;
                card.style.transform = `perspective(900px) rotateX(${-py * 8}deg) rotateY(${px * 10}deg) translateY(-4px)`;
            });
            card.addEventListener('mouseleave', () => { card.style.transform = ''; });
        });
        const photo = document.querySelector('.photo-wrap');
        if (photo) {
            const hero = document.querySelector('.hero-visual');
            hero.addEventListener('mousemove', e => {
                const r = hero.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width - .5;
                const py = (e.clientY - r.top) / r.height - .5;
                photo.style.transform = `perspective(800px) rotateX(${-py * 12}deg) rotateY(${px * 12}deg)`;
            });
            hero.addEventListener('mouseleave', () => { photo.style.transform = ''; });
        }

        // Spotlight glow that follows the pointer across bento and stat cards
        document.querySelectorAll('.bento-card, .stat').forEach(card => {
            card.addEventListener('mousemove', e => {
                const r = card.getBoundingClientRect();
                card.style.setProperty('--mx', `${e.clientX - r.left}px`);
                card.style.setProperty('--my', `${e.clientY - r.top}px`);
            });
        });
    }

    /* ---------- Copy email ---------- */
    const copyBtn = document.getElementById('copy-email');
    if (copyBtn) {
        const email = 'karuturividyasagar@gmail.com';
        copyBtn.addEventListener('click', async () => {
            const label = copyBtn.querySelector('span');
            try {
                await navigator.clipboard.writeText(email);
            } catch (_) {
                const input = document.createElement('input');
                input.value = email; document.body.appendChild(input);
                input.select(); document.execCommand('copy'); input.remove();
            }
            label.textContent = 'Copied';
            copyBtn.classList.add('copied');
            setTimeout(() => { label.textContent = 'Copy email'; copyBtn.classList.remove('copied'); }, 1800);
        });
    }
})();
