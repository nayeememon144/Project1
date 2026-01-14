/**
 * EduVerse - Enhanced Animations & Interactivity
 */

(function() {
    'use strict';

    // ================================
    // SCROLL ANIMATIONS
    // ================================
    
    const scrollAnimator = {
        init() {
            this.elements = document.querySelectorAll('[data-animate]');
            this.staggerElements = document.querySelectorAll('.stagger-children');
            
            if (this.elements.length || this.staggerElements.length) {
                this.createObserver();
            }
        },
        
        createObserver() {
            const options = {
                root: null,
                rootMargin: '0px 0px -50px 0px',
                threshold: 0.1
            };
            
            this.observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const delay = entry.target.dataset.delay || 0;
                        setTimeout(() => {
                            entry.target.classList.add('animated');
                        }, delay);
                        this.observer.unobserve(entry.target);
                    }
                });
            }, options);
            
            this.elements.forEach(el => this.observer.observe(el));
            this.staggerElements.forEach(el => this.observer.observe(el));
        }
    };

    // ================================
    // RIPPLE EFFECT
    // ================================
    
    const rippleEffect = {
        init() {
            document.querySelectorAll('.btn-ripple, .btn-primary, .btn-secondary').forEach(btn => {
                btn.addEventListener('click', this.createRipple.bind(this));
            });
        },
        
        createRipple(e) {
            const btn = e.currentTarget;
            const rect = btn.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            const ripple = document.createElement('span');
            ripple.className = 'ripple';
            ripple.style.cssText = `
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.4);
                transform: scale(0);
                animation: ripple 0.6s linear;
                pointer-events: none;
            `;
            
            btn.style.position = 'relative';
            btn.style.overflow = 'hidden';
            btn.appendChild(ripple);
            
            setTimeout(() => ripple.remove(), 600);
        }
    };

    // ================================
    // MAGNETIC BUTTON EFFECT
    // ================================
    
    const magneticEffect = {
        init() {
            document.querySelectorAll('.btn-magnetic').forEach(btn => {
                btn.addEventListener('mousemove', this.handleMove.bind(this));
                btn.addEventListener('mouseleave', this.handleLeave.bind(this));
            });
        },
        
        handleMove(e) {
            const btn = e.currentTarget;
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
        },
        
        handleLeave(e) {
            e.currentTarget.style.transform = 'translate(0, 0)';
        }
    };

    // ================================
    // TILT EFFECT (3D Cards)
    // ================================
    
    const tiltEffect = {
        init() {
            document.querySelectorAll('.tilt-card, .course-card, .card').forEach(card => {
                card.addEventListener('mousemove', this.handleMove.bind(this));
                card.addEventListener('mouseleave', this.handleLeave.bind(this));
            });
        },
        
        handleMove(e) {
            const card = e.currentTarget;
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
            card.style.transition = 'none';
        },
        
        handleLeave(e) {
            const card = e.currentTarget;
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)';
            card.style.transition = 'transform 0.5s ease';
        }
    };

    // ================================
    // COUNTER ANIMATION
    // ================================
    
    const counterAnimation = {
        init() {
            const counters = document.querySelectorAll('[data-counter]');
            if (!counters.length) return;
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        this.animateCounter(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });
            
            counters.forEach(counter => observer.observe(counter));
        },
        
        animateCounter(el) {
            const target = parseInt(el.dataset.counter);
            const duration = parseInt(el.dataset.duration) || 2000;
            const suffix = el.dataset.suffix || '';
            const prefix = el.dataset.prefix || '';
            const start = 0;
            const startTime = performance.now();
            
            const update = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic
                const current = Math.floor(start + (target - start) * easeProgress);
                
                el.textContent = prefix + current.toLocaleString() + suffix;
                
                if (progress < 1) {
                    requestAnimationFrame(update);
                }
            };
            
            requestAnimationFrame(update);
        }
    };

    // ================================
    // TYPING EFFECT
    // ================================
    
    const typingEffect = {
        init() {
            document.querySelectorAll('[data-typing]').forEach(el => {
                this.type(el);
            });
        },
        
        type(el) {
            const text = el.dataset.typing;
            const speed = parseInt(el.dataset.speed) || 100;
            let i = 0;
            el.textContent = '';
            el.style.borderRight = '2px solid currentColor';
            
            const typeChar = () => {
                if (i < text.length) {
                    el.textContent += text.charAt(i);
                    i++;
                    setTimeout(typeChar, speed);
                } else {
                    // Blink cursor
                    setInterval(() => {
                        el.style.borderColor = el.style.borderColor === 'transparent' ? 'currentColor' : 'transparent';
                    }, 500);
                }
            };
            
            setTimeout(typeChar, 500);
        }
    };

    // ================================
    // PARALLAX EFFECT
    // ================================
    
    const parallaxEffect = {
        init() {
            this.elements = document.querySelectorAll('[data-parallax]');
            if (this.elements.length) {
                window.addEventListener('scroll', this.handleScroll.bind(this), { passive: true });
            }
        },
        
        handleScroll() {
            const scrolled = window.pageYOffset;
            
            this.elements.forEach(el => {
                const speed = parseFloat(el.dataset.parallax) || 0.5;
                const yPos = -(scrolled * speed);
                el.style.transform = `translate3d(0, ${yPos}px, 0)`;
            });
        }
    };

    // ================================
    // SMOOTH SCROLL
    // ================================
    
    const smoothScroll = {
        init() {
            document.querySelectorAll('a[href^="#"]').forEach(anchor => {
                anchor.addEventListener('click', (e) => {
                    const targetId = anchor.getAttribute('href');
                    if (targetId === '#') return;
                    
                    const target = document.querySelector(targetId);
                    if (target) {
                        e.preventDefault();
                        target.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }
                });
            });
        }
    };

    // ================================
    // NAVBAR SCROLL EFFECT
    // ================================
    
    const navbarScroll = {
        init() {
            const navbar = document.getElementById('navbar');
            if (!navbar) return;
            
            let lastScroll = 0;
            
            window.addEventListener('scroll', () => {
                const currentScroll = window.pageYOffset;
                
                // Add shadow on scroll
                if (currentScroll > 10) {
                    navbar.classList.add('shadow-lg');
                } else {
                    navbar.classList.remove('shadow-lg');
                }
                
                // Hide/show on scroll direction
                if (currentScroll > lastScroll && currentScroll > 100) {
                    navbar.style.transform = 'translateY(-100%)';
                } else {
                    navbar.style.transform = 'translateY(0)';
                }
                
                lastScroll = currentScroll;
            }, { passive: true });
        }
    };

    // ================================
    // PROGRESS BAR ANIMATION
    // ================================
    
    const progressBarAnimation = {
        init() {
            const progressBars = document.querySelectorAll('.progress-bar-fill[data-progress]');
            if (!progressBars.length) return;
            
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const progress = entry.target.dataset.progress;
                        entry.target.style.width = progress + '%';
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });
            
            progressBars.forEach(bar => {
                bar.style.width = '0%';
                bar.style.transition = 'width 1s ease-out';
                observer.observe(bar);
            });
        }
    };

    // ================================
    // TOAST ANIMATIONS
    // ================================
    
    window.showAnimatedToast = function(message, type = 'success', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = 'fixed bottom-4 right-4 z-50 animate-slide-in-right';
        
        const icons = {
            success: '<i class="bi bi-check-circle-fill text-green-400"></i>',
            error: '<i class="bi bi-x-circle-fill text-red-400"></i>',
            warning: '<i class="bi bi-exclamation-circle-fill text-yellow-400"></i>',
            info: '<i class="bi bi-info-circle-fill text-blue-400"></i>'
        };
        
        toast.innerHTML = `
            <div class="bg-gray-900 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 max-w-sm">
                ${icons[type] || icons.info}
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" class="ml-2 hover:text-gray-300">
                    <i class="bi bi-x"></i>
                </button>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideInRight 0.3s ease reverse forwards';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    };

    // ================================
    // CONFETTI EFFECT
    // ================================
    
    window.showConfetti = function(duration = 3000) {
        const colors = ['#6366f1', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b'];
        const confettiCount = 100;
        const container = document.createElement('div');
        container.className = 'fixed inset-0 pointer-events-none z-50 overflow-hidden';
        document.body.appendChild(container);
        
        for (let i = 0; i < confettiCount; i++) {
            const confetti = document.createElement('div');
            confetti.style.cssText = `
                position: absolute;
                width: ${Math.random() * 10 + 5}px;
                height: ${Math.random() * 10 + 5}px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                left: ${Math.random() * 100}%;
                top: -20px;
                border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
                animation: confetti ${Math.random() * 2 + 2}s linear forwards;
                animation-delay: ${Math.random() * 0.5}s;
            `;
            container.appendChild(confetti);
        }
        
        setTimeout(() => container.remove(), duration);
    };

    // ================================
    // IMAGE LAZY LOADING WITH ANIMATION
    // ================================
    
    const lazyLoadImages = {
        init() {
            const images = document.querySelectorAll('img[data-src]');
            if (!images.length) return;
            
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.classList.add('animate-fade-in');
                        img.removeAttribute('data-src');
                        imageObserver.unobserve(img);
                    }
                });
            });
            
            images.forEach(img => imageObserver.observe(img));
        }
    };

    // ================================
    // TOOLTIP
    // ================================
    
    const tooltips = {
        init() {
            document.querySelectorAll('[data-tooltip]').forEach(el => {
                el.addEventListener('mouseenter', this.show.bind(this));
                el.addEventListener('mouseleave', this.hide.bind(this));
            });
        },
        
        show(e) {
            const el = e.currentTarget;
            const text = el.dataset.tooltip;
            const position = el.dataset.tooltipPosition || 'top';
            
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip-popup animate-fade-in';
            tooltip.textContent = text;
            tooltip.style.cssText = `
                position: absolute;
                background: #1f2937;
                color: white;
                padding: 0.5rem 0.75rem;
                border-radius: 0.5rem;
                font-size: 0.875rem;
                white-space: nowrap;
                z-index: 1000;
                pointer-events: none;
            `;
            
            document.body.appendChild(tooltip);
            
            const rect = el.getBoundingClientRect();
            const tooltipRect = tooltip.getBoundingClientRect();
            
            let top, left;
            switch (position) {
                case 'bottom':
                    top = rect.bottom + 8;
                    left = rect.left + (rect.width - tooltipRect.width) / 2;
                    break;
                case 'left':
                    top = rect.top + (rect.height - tooltipRect.height) / 2;
                    left = rect.left - tooltipRect.width - 8;
                    break;
                case 'right':
                    top = rect.top + (rect.height - tooltipRect.height) / 2;
                    left = rect.right + 8;
                    break;
                default: // top
                    top = rect.top - tooltipRect.height - 8;
                    left = rect.left + (rect.width - tooltipRect.width) / 2;
            }
            
            tooltip.style.top = top + window.scrollY + 'px';
            tooltip.style.left = left + 'px';
            
            el._tooltip = tooltip;
        },
        
        hide(e) {
            if (e.currentTarget._tooltip) {
                e.currentTarget._tooltip.remove();
                delete e.currentTarget._tooltip;
            }
        }
    };

    // ================================
    // MODAL ANIMATIONS
    // ================================
    
    window.showAnimatedModal = function(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) return;
        
        modal.classList.remove('hidden');
        modal.querySelector('.modal-content').classList.add('animate-scale-in');
        document.body.style.overflow = 'hidden';
    };
    
    window.hideAnimatedModal = function(modalId) {
        const modal = document.getElementById(modalId);
        if (!modal) return;
        
        const content = modal.querySelector('.modal-content');
        content.style.animation = 'scaleIn 0.3s ease reverse forwards';
        
        setTimeout(() => {
            modal.classList.add('hidden');
            content.style.animation = '';
            document.body.style.overflow = '';
        }, 300);
    };

    // ================================
    // CURSOR EFFECTS
    // ================================
    
    const customCursor = {
        init() {
            if (window.innerWidth < 768) return; // Skip on mobile
            
            const cursor = document.createElement('div');
            cursor.id = 'custom-cursor';
            cursor.innerHTML = '<div class="cursor-dot"></div><div class="cursor-ring"></div>';
            cursor.style.cssText = `
                position: fixed;
                pointer-events: none;
                z-index: 9999;
                mix-blend-mode: difference;
            `;
            
            const style = document.createElement('style');
            style.textContent = `
                #custom-cursor .cursor-dot {
                    width: 8px;
                    height: 8px;
                    background: white;
                    border-radius: 50%;
                    position: absolute;
                    transform: translate(-50%, -50%);
                    transition: transform 0.1s ease;
                }
                #custom-cursor .cursor-ring {
                    width: 40px;
                    height: 40px;
                    border: 2px solid rgba(255,255,255,0.5);
                    border-radius: 50%;
                    position: absolute;
                    transform: translate(-50%, -50%);
                    transition: all 0.15s ease;
                }
                #custom-cursor.hover .cursor-ring {
                    width: 60px;
                    height: 60px;
                    border-color: rgba(99, 102, 241, 0.8);
                }
                #custom-cursor.click .cursor-dot {
                    transform: translate(-50%, -50%) scale(0.5);
                }
            `;
            
            // Only add custom cursor if user hasn't disabled it
            if (!document.body.classList.contains('no-custom-cursor')) {
                document.head.appendChild(style);
                document.body.appendChild(cursor);
                
                document.addEventListener('mousemove', (e) => {
                    cursor.style.left = e.clientX + 'px';
                    cursor.style.top = e.clientY + 'px';
                });
                
                document.querySelectorAll('a, button, input, [role="button"]').forEach(el => {
                    el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
                    el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
                });
                
                document.addEventListener('mousedown', () => cursor.classList.add('click'));
                document.addEventListener('mouseup', () => cursor.classList.remove('click'));
            }
        }
    };

    // ================================
    // INITIALIZE ALL
    // ================================
    
    function init() {
        // Check for reduced motion preference
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            console.log('Reduced motion preferred - animations disabled');
            return;
        }
        
        scrollAnimator.init();
        rippleEffect.init();
        magneticEffect.init();
        tiltEffect.init();
        counterAnimation.init();
        typingEffect.init();
        parallaxEffect.init();
        smoothScroll.init();
        navbarScroll.init();
        progressBarAnimation.init();
        lazyLoadImages.init();
        tooltips.init();
        // customCursor.init(); // Uncomment to enable custom cursor
        
        console.log('🎨 EduVerse animations initialized');
    }
    
    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();
