
const icons = document.querySelectorAll(".desktop-icon");
const windows = document.querySelectorAll(".window");

const startButton = document.getElementById("startButton");
const startMenu = document.getElementById("startMenu");
const startItems = document.querySelectorAll(".start-item");

const isMobile = window.matchMedia("(max-width: 768px)");

let topZ = 10;

const MIN_WIDTH = 250;
const MIN_HEIGHT = 180;

function getDesktopHeight() {
    const taskbarHeight = isMobile.matches ? 50 : 42;
    return window.innerHeight - taskbarHeight;
}

function openWindow(windowId) {
    const win = document.getElementById(windowId);

    if (!win) return;

    if (!win.open) {
        win.show();
        win.querySelector(".close-btn")?.blur();
    }

    win.style.zIndex = ++topZ;
    constrainWindow(win);
}

function constrainWindow(win) {
    if (isMobile.matches) return;

    const rect = win.getBoundingClientRect();
    
    const width = Math.min(rect.width, window.innerWidth);
    const height = Math.min(rect.height, getDesktopHeight());

    const left = Math.max(0, Math.min(rect.left, window.innerWidth-width));
    const top = Math.max(0, Math.min(rect.top, getDesktopHeight() - height));

    win.style.width = width + "px";
    win.style.height = height + "px";
    win.style.left = left + "px";
    win.style.top = top + "px";
}

const resizeDirections = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];

windows.forEach(win => {
    resizeDirections.forEach(direction => {
        const handle = document.createElement("div");

        handle.className = `resize-handle resize-${direction}`;
        handle.dataset.direction = direction;

        win.appendChild(handle);
    });
});

icons.forEach(icon => {
    icon.addEventListener("click", () => {
        if (isMobile.matches) {
            openWindow(icon.dataset.window);
        }
    });

    icon.addEventListener("dblclick", () => {
        if (!isMobile.matches) {
            openWindow(icon.dataset.window);
        }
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
    let resizing = false;

    let offsetX = 0;
    let offsetY = 0;

    let startX = 0;
    let startY = 0;

    let startLeft = 0;
    let startTop = 0;
    let startWidth = 0;
    let startHeight = 0;

    let direction = "";

    closeBtn.addEventListener("click", () => {
        win.close();
    });

    win.addEventListener("pointerdown", () => {
        win.style.zIndex = ++topZ;
    });

    titleBar.addEventListener("pointerdown", event => {
        if (isMobile.matches) return;
        if (event.target.closest("button")) return;

        if (event.target.closest(".resize-handle")) return;

        if (event.button !== 0) return;

        dragging = true;

        const rect = win.getBoundingClientRect();

        offsetX = event.clientX - rect.left;
        offsetY = event.clientY - rect.top;

        win.style.left = rect.left + "px";
        win.style.top = rect.top + "px";

        win.style.zIndex = ++topZ;

        titleBar.setPointerCapture(event.pointerId);
    });

    titleBar.addEventListener("pointermove", event => {
        if (!dragging) return;

        const rect = win.getBoundingClientRect();

        const maxLeft = window.innerWidth - rect.width;
        const maxTop = getDesktopHeight() - rect.height;

        const left = Math.max(0, Math.min(event.clientX - offsetX, maxLeft));
        const top = Math.max(0, Math.min(event.clientY - offsetY, maxTop));

        win.style.left = left + "px";
        win.style.top = top + "px";
    });

    titleBar.addEventListener("pointerup", () => {
        dragging = false;
    });

    titleBar.addEventListener("pointercancel", () => {
        dragging = false;
    });

    win.querySelectorAll(".resize-handle").forEach(handle => {
        handle.addEventListener("pointerdown", event => {
            if (isMobile.matches) return;
            if (event.button !== 0) return;

            event.preventDefault();
            event.stopPropagation();

            resizing = true;

            direction = handle.dataset.direction;

            const rect = win.getBoundingClientRect();

            startX = event.clientX;
            startY = event.clientY;

            startLeft = rect.left;
            startTop = rect.top;

            startWidth = rect.width;
            startHeight = rect.height;

            win.style.zIndex = ++topZ;

            handle.setPointerCapture(event.pointerId);
        });

        handle.addEventListener("pointermove", event => {
            if (!resizing) return;

            const dx = event.clientX - startX;
            const dy = event.clientY - startY;

            let left = startLeft;
            let top = startTop;

            let width = startWidth;
            let height = startHeight;

            if (direction.includes("e")) {
                width = Math.min(
                    Math.max(MIN_WIDTH, startWidth+dx),
                    window.innerWidth - startLeft
                );
            }

            if (direction.includes("w")) {
                const right = startLeft + startWidth;

                left = Math.max(0, Math.min(startLeft+dx, right-MIN_WIDTH));

                width = right - left;
            }

            if (direction.includes("s")) {
                height = Math.min(
                    Math.max(MIN_HEIGHT, startHeight + dy),
                    getDesktopHeight() - startTop
                );
            }

            if (direction.includes("n")) {
                const bottom = startTop + startHeight;

                top = Math.max(0, Math.min(startTop + dy, bottom - MIN_HEIGHT));

                height = bottom - top;
            }

            win.style.left = left + "px";
            win.style.top = top + "px";
            win.style.width = width + "px";
            win.style.height = height + "px";
        });

        handle.addEventListener("pointerup", () => {
            resizing = false;
        });

        handle.addEventListener("pointercancel", () => {
            resizing = false;
        });
    });
});

window.addEventListener("resize", () => {
    windows.forEach(win => {
        if (win.open) constrainWindow(win);
    });
});

async function loadContent() {
    const slots = document.querySelectorAll(".slot[data-content]");
    for (const slot of slots) {
        const file = isMobile.matches && slot.dataset.mobileContent ? slot.dataset.mobileContent : slot.dataset.content;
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

isMobile.addEventListener("change", () => {
    loadContent();

    windows.forEach(win => {
        if (win.open) {
            constrainWindow(win);
        }
    });
});

function updateClock() {
    const now = new Date();

    document.getElementById("clock").textContent =
        now.toLocaleTimeString("en-GB");

    document.getElementById("date").textContent =
        now.toLocaleDateString("en-GB");
}

const galleryImages = [
    {
        src: "assets/imgs/photo02.png",
        title: "CyberDuck Line Follower robot",
        description: "CyberDuck line follower robot developed during September 2023. It won second place at the line follower competition at OSHWDem (Open Source Hardware Demonstration) the following month."
    },
    {
        src: "assets/imgs/photo03.png",
        title: "Bumping car robot",
        description: "Bumping car robot designed in early 2025. It is based on ESP32 and it can be controlled through most modern game controllers thanks to Bluepad32"
    },
    {
        src: "assets/imgs/photo99.png",
        title: "Some of my rubber ducks...",
        description: "...as of June 2025"
    },
];

let currentImage = 0;

const galleryImage = document.getElementById("galleryImage");
const galleryTitle = document.getElementById("galleryTitle");
const galleryDescription = document.getElementById("galleryDescription");
const galleryCounter = document.getElementById("galleryCounter");

function showGalleryImage(index) {
    currentImage = (index + galleryImages.length) % galleryImages.length;

    const image = galleryImages[currentImage];

    galleryImage.src = image.src;
    galleryTitle.textContent = image.title;
    galleryDescription.textContent = image.description;

    galleryCounter.textContent = `${currentImage+1} / ${galleryImages.length}`;
}

document.getElementById("galleryPrevious").addEventListener("click", () => {
    showGalleryImage(currentImage - 1);
});

document.getElementById("galleryNext").addEventListener("click", () => {
    showGalleryImage(currentImage + 1);
});

document.addEventListener('click', async (event) => {
    const tab = event.target.closest('#worksTabs .tab');
    
    const tabs = document.querySelectorAll('#worksTabs .tab');
    const content = document.getElementById('worksContent');

    tabs.forEach(button => {
        button.classList.toggle('is-active', button === tab);
    });

    const response = await fetch(tab.dataset.content);
    content.innerHTML = await response.text();
})

document.querySelector('#worksTabs .tab')?.click();
updateClock();
setInterval(updateClock, 1000);
showGalleryImage(0);
openWindow("helpWindow");
loadContent();