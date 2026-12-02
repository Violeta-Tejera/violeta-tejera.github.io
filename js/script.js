
const icons = document.querySelectorAll(".desktop-icon");
const windows = document.querySelectorAll(".window");

const startButton = document.getElementById("startButton");
const startMenu = document.getElementById("startMenu");
const startItems = document.querySelectorAll(".start-item");

let topZ = 10;

function openWindow(windowId) {
    const win = document.getElementById(windowId);

    if (!win) return;

    if (!win.open) {
        win.show();
    }

    win.style.zIndex = ++topZ;
}

icons.forEach(icon => {
    icon.addEventListener("dblclick", () => {
        openWindow(icon.dataset.window);
    });
});

startButton.addEventListener("click", event => {
    event.stopPropagation();

    const isOpen = startMenu.classList.toggle("open");

    startButton.setAttribute("aria-expanded", isOpen);
});

startItems.forEach(item => {
    item.addEventListener("click", () => {
        openWindow(item.dataset.window);

        startMenu.classList.remove("open");
        startButton.setAttribute("aria-expanded", "false");
    });
});

document.addEventListener("click", event => {
    if (
        !startMenu.contains(event.target) &&
        !startButton.contains(event.target)
    ) {
        startMenu.classList.remove("open");
        startButton.setAttribute("aria-expanded", "false");
    }
});

windows.forEach(win => {
    const titleBar = win.querySelector(".dialog-header");
    const closeBtn = win.querySelector(".close-btn");

    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    closeBtn.addEventListener("click", () => {
        win.close();
    });

    win.addEventListener("pointerdown", () => {
        win.style.zIndex = ++topZ;
    });

    titleBar.addEventListener("pointerdown", event => {
        if (event.target.closest("button")) return;

        dragging = true;

        const rect = win.getBoundingClientRect();

        offsetX = event.clientX - rect.left;
        offsetY = event.clientY - rect.top;

        win.style.position = "fixed";
        win.style.margin = "0";
        win.style.transform = "none";

        win.style.left = rect.left + "px";
        win.style.top = rect.top + "px";

        win.style.zIndex = ++topZ;

        titleBar.setPointerCapture(event.pointerId);
    });

    titleBar.addEventListener("pointermove", event => {
        if (!dragging) return;

        win.style.left =
            Math.max(0, event.clientX - offsetX) + "px";

        win.style.top =
            Math.max(0, event.clientY - offsetY) + "px";
    });

    titleBar.addEventListener("pointerup", () => {
        dragging = false;
    });

    titleBar.addEventListener("pointercancel", () => {
        dragging = false;
    });

});

async function loadContent() {

    const slots = document.querySelectorAll(".slot[data-content]");

    for (const slot of slots) {

        const file = slot.dataset.content;

        try {

            const response = await fetch(file);

            if (!response.ok) {
                throw new Error("Could not load " + file);
            }

            slot.innerHTML = await response.text();

        } catch (error) {

            slot.textContent = "Error loading content.";

            console.error(error);

        }

    }

}

openWindow("helpWindow");
loadContent();

function updateClock() {
    const now = new Date();

    document.getElementById("clock").textContent =
        now.toLocaleTimeString("en-GB");

    document.getElementById("date").textContent =
        now.toLocaleDateString("en-GB");
}

updateClock();

setInterval(updateClock, 1000);
