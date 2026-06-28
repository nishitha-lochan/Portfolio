document.addEventListener('DOMContentLoaded', () => {

    // ─── 1. Lenis Smooth Scroll ────────────────────────────────────────────────
    const lenis = new Lenis({
        duration: 1.4,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.9,
        smoothTouch: false,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // ─── 2. Nav smooth scroll (Lenis) ─────────────────────────────────────────
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                lenis.scrollTo(targetEl, {
                    offset: -80,
                    duration: 1.8,
                    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
                });
                // Close mobile menu if open
                const mobileMenu = document.querySelector('.mobile-menu-btn');
                const navLinks = document.querySelector('.nav-links');
                if (mobileMenu && navLinks) {
                    mobileMenu.classList.remove('active');
                    navLinks.classList.remove('mobile-open');
                }
            }
        });
    });

    // ─── 3. Custom Cursor ─────────────────────────────────────────────────────
    const cursorDot     = document.querySelector('.custom-cursor-dot');
    const cursorOutline = document.querySelector('.custom-cursor-outline');
    let mouseX = 0, mouseY = 0, outlineX = 0, outlineY = 0;
    const cursorSpeed = 0.13;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (cursorDot)     cursorDot.style.opacity     = '1';
        if (cursorOutline) cursorOutline.style.opacity = '1';
    });

    (function animateCursor() {
        outlineX += (mouseX - outlineX) * cursorSpeed;
        outlineY += (mouseY - outlineY) * cursorSpeed;
        if (cursorDot) {
            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top  = `${mouseY}px`;
        }
        if (cursorOutline) {
            cursorOutline.style.left = `${outlineX}px`;
            cursorOutline.style.top  = `${outlineY}px`;
        }
        requestAnimationFrame(animateCursor);
    })();

    document.querySelectorAll('a, button, .project-card, .btn, .nav-link, .hex-skill-item, .logo, .social-links a')
        .forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursorDot?.classList.add('hovered');
                cursorOutline?.classList.add('hovered');
            });
            el.addEventListener('mouseleave', () => {
                cursorDot?.classList.remove('hovered');
                cursorOutline?.classList.remove('hovered');
            });
        });

    // ─── 4. Page Loader ───────────────────────────────────────────────────────
    const loader      = document.querySelector('.page-loader');
    const progressBar = document.querySelector('.loader-progress');
    let loadPct = 0;
    const loadTimer = setInterval(() => {
        loadPct += Math.floor(Math.random() * 10) + 4;
        if (loadPct >= 95) { loadPct = 95; clearInterval(loadTimer); }
        if (progressBar) progressBar.style.width = `${loadPct}%`;
    }, 35);

    window.addEventListener('load', () => {
        clearInterval(loadTimer);
        if (progressBar) progressBar.style.width = '100%';
        setTimeout(() => {
            if (loader) {
                loader.classList.add('fade-out');
                setTimeout(revealOnLoad, 300);
            }
        }, 450);
    });

    // ─── 5. Word-split headings ───────────────────────────────────────────────
    // Wraps every word in a clip container for masked slide-in reveals
    function splitTextIntoWords(el) {
        const text  = el.textContent.trim();
        const words = text.split(' ');
        el.innerHTML = words.map(w =>
            `<span class="word-split-wrap"><span class="word-split">${w}</span></span>`
        ).join(' ');
    }

    document.querySelectorAll('.section-title, .column-title').forEach(el => {
        splitTextIntoWords(el);
    });

    // ─── 6. Scroll-Progress Reveal (Obermann style) ───────────────────────────
    const revealTargets = document.querySelectorAll('[data-reveal]');

    function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
    function lerp(a, b, t)      { return a + (b - a) * t; }

    function onScrollTick() {
        const viewH = window.innerHeight;

        revealTargets.forEach(el => {
            const rect     = el.getBoundingClientRect();
            const elTop    = rect.top;
            const elH      = Math.max(rect.height, 1);
            // progress: 0 when element enters bottom of viewport, 1 when its top reaches 25% from top
            const progress = clamp((viewH - elTop) / (viewH * 0.72 + elH * 0.28), 0, 1);

            if (progress > 0.02) el.classList.add('revealed');

            // Animate word splits
            el.querySelectorAll('.word-split').forEach((word, i) => {
                const wordDelay = i * 0.055;
                const wordProg  = clamp((progress - wordDelay) / 0.45, 0, 1);
                const eased     = 1 - Math.pow(1 - wordProg, 3); // ease-out cubic
                word.style.transform = `translateY(${lerp(65, 0, eased)}%)`;
                word.style.opacity   = `${eased}`;
            });
        });

        // Reveal footer
        const footer = document.querySelector('footer');
        if (footer) {
            const footerRect = footer.getBoundingClientRect();
            if (footerRect.top < viewH - 50) {
                footer.classList.add('revealed');
            }
        }
    }

    // Hook into Lenis scroll for smooth sync
    lenis.on('scroll', onScrollTick);
    // Initial call so elements already in view reveal immediately
    setTimeout(onScrollTick, 80);

    // ─── 7. Hero reveal on load ───────────────────────────────────────────────
    function revealOnLoad() {
        const heroItems = document.querySelectorAll('.hero-section [data-reveal]');
        heroItems.forEach((el, i) => {
            setTimeout(() => {
                el.classList.add('revealed');
                el.querySelectorAll('.word-split').forEach((word, wi) => {
                    setTimeout(() => {
                        word.style.transform = 'translateY(0%)';
                        word.style.opacity   = '1';
                    }, wi * 75);
                });
            }, i * 170);
        });
    }

    // ─── 8. Navbar + Active section ──────────────────────────────────────────
    const navbar   = document.querySelector('.navbar');
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    function syncNav() {
        navbar?.classList.toggle('scrolled', window.scrollY > 50);
        const midY = window.scrollY + window.innerHeight / 3;
        let active = '';
        sections.forEach(sec => {
            if (midY >= sec.offsetTop && midY < sec.offsetTop + sec.offsetHeight) {
                active = sec.id;
            }
        });
        navLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${active}`);
        });
    }
    window.addEventListener('scroll', syncNav, { passive: true });
    syncNav();

    // ─── 9. Parallax background shapes ───────────────────────────────────────
    const bgShapes = document.querySelectorAll('.bg-shape');
    let mx = 0, my = 0, sy = 0;

    document.addEventListener('mousemove', e => {
        mx = e.clientX - window.innerWidth  / 2;
        my = e.clientY - window.innerHeight / 2;
    });
    lenis.on('scroll', e => { sy = e.scroll; });

    (function rafParallax() {
        bgShapes.forEach((shape, i) => {
            const mf = (i + 1) * 0.012;
            const sf = (i + 1) * 0.06;
            shape.style.transform = `translate(${mx * mf}px, ${my * mf - sy * sf}px)`;
        });
        requestAnimationFrame(rafParallax);
    })();

    // ─── 10. Stat counter (preserves suffix like + or text) ──────────────────
    const statObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el  = entry.target;
            const raw = el.innerText.trim();
            const numMatch = raw.match(/^([\d.]+)/);
            if (numMatch) {
                const end = parseFloat(numMatch[1]);
                const suffix = raw.replace(numMatch[1], '');
                const hasDecimal = numMatch[1].includes('.');
                let startTs = null;
                const dur = 2000;
                const step = ts => {
                    if (!startTs) startTs = ts;
                    const p = Math.min((ts - startTs) / dur, 1);
                    // Ease-out cubic
                    const easedP = 1 - Math.pow(1 - p, 3);
                    const val = easedP * end;
                    el.innerHTML = (hasDecimal ? val.toFixed(2) : Math.floor(val)) + suffix;
                    if (p < 1) requestAnimationFrame(step);
                };
                requestAnimationFrame(step);
            }
            statObserver.unobserve(el);
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('.stat-number').forEach(s => statObserver.observe(s));

    // ─── 11. Project Filtering ────────────────────────────────────────────────
    const filterBtns   = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            if (btn.classList.contains('active')) return;
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.getAttribute('data-filter');
            projectCards.forEach(card => {
                card.classList.add('fade-out');
                setTimeout(() => {
                    const cat = card.getAttribute('data-category');
                    if (filter === 'all' || cat === filter) {
                        card.classList.remove('hide');
                        void card.offsetWidth;
                        card.classList.remove('fade-out');
                    } else {
                        card.classList.add('hide');
                    }
                }, 350);
            });
        });
    });

    // ─── 12. Scroll Progress Bar ──────────────────────────────────────────────
    const scrollProgress = document.createElement('div');
    scrollProgress.classList.add('scroll-progress');
    document.body.prepend(scrollProgress);

    function updateScrollProgress() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        scrollProgress.style.width = `${scrollPct}%`;
    }
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    lenis.on('scroll', updateScrollProgress);

    // ─── 13. Mobile Menu Toggle ───────────────────────────────────────────────
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const mobileNavLinks = document.querySelector('.nav-links');

    if (mobileMenuBtn && mobileNavLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenuBtn.classList.toggle('active');
            mobileNavLinks.classList.toggle('mobile-open');
        });
    }

    // ─── 14. Magnetic Button Effect ───────────────────────────────────────────
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top  - rect.height / 2;
            btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
        });
    });

    // ─── 15. Project Card 3D Tilt ─────────────────────────────────────────────
    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width  - 0.5;
            const y = (e.clientY - rect.top)  / rect.height - 0.5;
            card.style.transform = `perspective(800px) rotateX(${y * -5}deg) rotateY(${x * 5}deg) translateY(-8px)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // ─── 16. Hero Particle Trail ──────────────────────────────────────────────
    const heroSection = document.querySelector('.hero-section');
    if (heroSection) {
        let particleThrottle = 0;
        heroSection.addEventListener('mousemove', (e) => {
            particleThrottle++;
            if (particleThrottle % 3 !== 0) return; // throttle particles

            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: 4px;
                height: 4px;
                background: var(--primary);
                border-radius: 50%;
                pointer-events: none;
                z-index: 2;
                left: ${e.clientX - heroSection.getBoundingClientRect().left}px;
                top: ${e.clientY - heroSection.getBoundingClientRect().top}px;
                opacity: 0.7;
                transition: all 1s ease;
                box-shadow: 0 0 6px rgba(0, 243, 255, 0.4);
            `;
            heroSection.appendChild(particle);

            requestAnimationFrame(() => {
                particle.style.opacity = '0';
                particle.style.transform = `translate(${(Math.random() - 0.5) * 60}px, ${(Math.random() - 0.5) * 60}px) scale(0)`;
            });

            setTimeout(() => particle.remove(), 1000);
        });
    }

    // ─── 17. Hex Grid Ripple Effect ───────────────────────────────────────────
    document.querySelectorAll('.hex-skill-item').forEach(hex => {
        hex.addEventListener('mouseenter', () => {
            // Add a brief scale bump
            hex.style.transition = 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)';
            hex.style.transform = 'translateY(-10px) scale(1.05)';
            setTimeout(() => {
                hex.style.transform = 'translateY(-8px) scale(1)';
            }, 200);
        });
        hex.addEventListener('mouseleave', () => {
            hex.style.transform = '';
            hex.style.transition = '';
        });
    });
});
