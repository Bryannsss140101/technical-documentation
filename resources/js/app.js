import { REPORTS } from "./reports.js";

const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.149/legacy";
const MAX_PAGE_WIDTH = 860;

const $ = id => document.getElementById(id);
const listEl = $("report-list");
const pagesEl = $("pages");
const statusEl = $("status");

let current = null;
let viewer = null;
let links = null;
let task = null;

// The PDF library is only loaded when a report is opened.
let library = null;
function loadLibrary() {
    library ??= (async () => {
        const pdfjs = await import(`${PDFJS}/build/pdf.min.mjs`);
        pdfjs.GlobalWorkerOptions.workerSrc = `${PDFJS}/build/pdf.worker.min.mjs`;
        globalThis.pdfjsLib = pdfjs;
        const { EventBus, PDFLinkService, PDFViewer } = await import(`${PDFJS}/web/pdf_viewer.mjs`);

        const eventBus = new EventBus();
        links = new PDFLinkService({ eventBus, externalLinkTarget: 2 });
        viewer = new PDFViewer({ container: pagesEl, eventBus, linkService: links, removePageBorders: true });
        links.setViewer(viewer);

        eventBus.on("pagesinit", () => {
            fitWidth();
            pagesEl.scrollTop = 0;
        });
        eventBus.on("pagerendered", () => { statusEl.hidden = true; });
        new ResizeObserver(fitWidth).observe(pagesEl);
        return pdfjs;
    })();
    library.catch(() => { library = null; });
    return library;
}

function fitWidth() {
    const page = viewer?.pagesCount && viewer.getPageView(0);
    if (!page || !pagesEl.clientWidth) return;
    const margin = pagesEl.clientWidth < 600 ? 16 : 48;
    const width = Math.min(pagesEl.clientWidth - margin, MAX_PAGE_WIDTH);
    const scale = width / (page.width / page.scale);
    if (Math.abs(scale - viewer.currentScale) > 0.001) viewer.currentScale = scale;
}

function setLink(id, url) {
    $(id).hidden = !url;
    if (url) $(id).href = url;
}

async function open(report) {
    if (report === current) return;
    current = report;

    document.title = `${report.title} · Technical Documentation`;
    $("title").textContent = report.title;
    $("description").textContent = report.description;
    setLink("code", report.code);
    setLink("demo", report.demo);
    setLink("open", report.file);
    setLink("download", report.file);
    for (const a of listEl.querySelectorAll("a")) {
        if (a.hash === `#${report.id}`) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
    }

    statusEl.textContent = "Loading…";
    statusEl.hidden = false;
    try {
        const pdfjs = await loadLibrary();
        if (report !== current) return;
        viewer.setDocument(null);
        links.setDocument(null);
        task?.destroy();
        const mine = task = pdfjs.getDocument(report.file);
        const pdf = await mine.promise;
        if (report !== current) return;
        viewer.setDocument(pdf);
        links.setDocument(pdf);
    } catch (error) {
        if (report !== current) return;
        console.error(error);
        current = null;
        statusEl.textContent = "The report could not be shown here. Use Open to read it.";
    }
}

// On a phone the list and the report are two screens; on a desktop, one.
const phone = matchMedia("(max-width: 760px)");

// Inside my portfolio, the links that leave the reports open in a new tab.
if (self !== top) {
    const home = $("home");
    home.textContent = "Open in full ↗";
    home.href = "./";
    for (const a of [home, $("code"), $("demo")]) a.target = "_blank";
}

function route() {
    const report = REPORTS.find(r => `#${r.id}` === location.hash);
    document.body.classList.toggle("reading", Boolean(report));
    if (report) open(report);
    else if (!phone.matches) open(REPORTS[0]);
    else document.title = "Technical Documentation";
}

for (const report of REPORTS) {
    const link = document.createElement("a");
    link.href = `#${report.id}`;
    const title = document.createElement("span");
    title.textContent = report.title;
    const date = document.createElement("small");
    date.textContent = report.date;
    link.append(title, date);
    const item = document.createElement("li");
    item.append(link);
    listEl.append(item);
}

addEventListener("hashchange", route);
phone.addEventListener("change", route);
route();
