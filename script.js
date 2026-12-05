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
