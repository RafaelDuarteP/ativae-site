document.documentElement.classList.add("js");

const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#site-navigation");
const menuOverlay = document.querySelector(".menu-overlay");
const mobileMenu = window.matchMedia("(max-width: 850px)");

const isMenuOpen = () => menuButton.getAttribute("aria-expanded") === "true";

const setMenuOpen = (open, restoreFocus = false) => {
    if (open && !mobileMenu.matches) {
        return;
    }

    header.classList.toggle("menu-is-open", open);
    document.body.classList.toggle("menu-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    menuOverlay.hidden = !open;
    navigation.inert = mobileMenu.matches && !open;

    if (open) {
        requestAnimationFrame(() => {
            if (isMenuOpen()) {
                navigation.querySelector("a").focus({ preventScroll: true });
            }
        });
    } else if (restoreFocus) {
        menuButton.focus({ preventScroll: true });
    }
};

menuButton.addEventListener("click", () => {
    setMenuOpen(!isMenuOpen(), true);
});

menuOverlay.addEventListener("click", () => {
    setMenuOpen(false, true);
});

navigation.addEventListener("click", event => {
    if (mobileMenu.matches && event.target instanceof Element && event.target.closest("a[href]")) {
        setMenuOpen(false, true);
    }
});

document.addEventListener("keydown", event => {
    if (!isMenuOpen()) {
        return;
    }

    if (event.key === "Escape") {
        event.preventDefault();
        setMenuOpen(false, true);
        return;
    }

    if (event.key === "Tab") {
        const focusableItems = [menuButton, ...navigation.querySelectorAll("a[href]")];
        const firstItem = focusableItems[0];
        const lastItem = focusableItems[focusableItems.length - 1];

        if (event.shiftKey && document.activeElement === firstItem) {
            event.preventDefault();
            lastItem.focus();
        } else if (!event.shiftKey && document.activeElement === lastItem) {
            event.preventDefault();
            firstItem.focus();
        }
    }
});

mobileMenu.addEventListener("change", event => {
    if (!event.matches && isMenuOpen()) {
        setMenuOpen(false);
    }

    navigation.inert = event.matches && !isMenuOpen();
});

navigation.inert = mobileMenu.matches;

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const scrollProgress = document.querySelector(".scroll-progress span");
const backToTop = document.querySelector(".back-to-top");

let scrollTicking = false;

const updateScrollEffects = () => {
    const scrollTop = window.scrollY;
    const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollRange > 0 ? scrollTop / scrollRange : 0;

    scrollProgress.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`;
    header.classList.toggle("is-scrolled", scrollTop > 24);

    if (scrollTop > 700) {
        backToTop.hidden = false;
        backToTop.classList.add("is-visible");
    } else {
        backToTop.classList.remove("is-visible");
        if (backToTop.hidden === false) {
            window.setTimeout(() => {
                if (!backToTop.classList.contains("is-visible")) {
                    backToTop.hidden = true;
                }
            }, 180);
        }
    }

    scrollTicking = false;
};

window.addEventListener("scroll", () => {
    if (!scrollTicking) {
        window.requestAnimationFrame(updateScrollEffects);
        scrollTicking = true;
    }
}, { passive: true });

backToTop.addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: reducedMotion.matches ? "auto" : "smooth"
    });
});

updateScrollEffects();

const revealElements = document.querySelectorAll(
    ".intro-grid, .founders-grid, .benefits-grid, .training-grid, " +
    ".information-grid, .next-class-grid, .structure, .faq-grid, .closing-content"
);

revealElements.forEach((element, index) => {
    element.dataset.reveal = index % 2 === 0 ? "left" : "right";
});

document.querySelectorAll(".benefit, .feature, .faq-card, .info-item").forEach(element => {
    element.dataset.reveal = "";
});

if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: "0px 0px -40px"
    });

    document.querySelectorAll("[data-reveal]").forEach(element => {
        revealObserver.observe(element);
    });
} else {
    document.querySelectorAll("[data-reveal]").forEach(element => {
        element.classList.add("is-visible");
    });
}

document.querySelectorAll("img").forEach(image => {
    const markLoaded = () => image.classList.add("is-loaded");

    if (image.complete) {
        markLoaded();
    } else {
        image.addEventListener("load", markLoaded, { once: true });
    }
});

const navLinks = [...document.querySelectorAll(".main-nav a[href^='#']")];
const trackedSections = navLinks
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            }

            navLinks.forEach(link => {
                link.classList.toggle(
                    "is-active",
                    link.getAttribute("href") === `#${entry.target.id}`
                );
            });
        });
    }, {
        rootMargin: "-35% 0px -55%",
        threshold: 0
    });

    trackedSections.forEach(section => sectionObserver.observe(section));
}
