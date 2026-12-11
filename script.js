const byId = id => document.getElementById(id);
const input = byId("searchinput");
const grid = byId("wordcontainer");
const statusText = byId("status");
const more = byId("more");
const details = byId("synonymcontainer");
let timer;
let version = 0;
let selectedCard;
let listScroll = 0;

async function getJSON(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Request failed");
    return response.json();
}

function showResults() {
    byId("detail").hidden = true;
    byId("results").hidden = false;
}

function startSearch(delay) {
    clearTimeout(timer);
    const current = ++version;
    showResults();
    grid.replaceChildren();
    grid.scrollTop = 0;
    selectedCard = null;
    more.hidden = true;
    more.disabled = false;
    statusText.textContent = "";
    if (!input.value.trim()) return;
    statusText.textContent = "กำลังค้นหา…";
    timer = setTimeout(() => loadPage(current), delay);
}

async function loadPage(current) {
    const keyword = input.value.trim();
    const offset = grid.children.length;
    more.disabled = true;
    try {
        const params = new URLSearchParams({ keyword, offset });
        const response = await getJSON("/searchword?" + params);
        const items = Array.isArray(response) ? response : response.items;
        const total = Array.isArray(response) ? items.length : response.total;
        if (current !== version) return;
        for (const item of items) {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "card";
            card.textContent = item.word;
            if (item.matchedSynonym) {
                const note = document.createElement("small");
                note.textContent = "พบในคำไวพจน์: " + item.matchedSynonym;
                card.append(note);
            }
            card.onclick = () => openWord(item, card);
            grid.append(card);
        }
        statusText.textContent = total ? `แสดง ${grid.children.length} จาก ${total} คำหลัก` :
            `ไม่พบคำว่า “${keyword}” ลองค้นด้วยคำที่สั้นลง`;
        more.hidden = grid.children.length >= total || !items.length;
        more.textContent = "แสดงเพิ่มอีก 20 คำ";
    } catch {
        if (current !== version) return;
        statusText.textContent = "โหลดผลค้นหาไม่สำเร็จ";
        more.hidden = false;
        more.textContent = "ลองอีกครั้ง";
    } finally {
        if (current === version) more.disabled = false;
    }
}

let detailVersion = 0;
async function openWord(item, card) {
    const request = ++detailVersion;
    const current = version;
    selectedCard = card;
    listScroll = grid.scrollTop;
    byId("results").hidden = true;
    byId("detail").hidden = false;
    const title = document.createElement("h3");
    title.tabIndex = -1;
    title.textContent = `คำไวพจน์ของ “${item.word}”`;
    const message = document.createElement("p");
    message.setAttribute("role", "status");
    message.textContent = "กำลังโหลด…";
    details.replaceChildren(title, message);
    title.focus({ preventScroll: true });
    byId("backclick").scrollIntoView({ block: "nearest" });
    try {
        const rows = await getJSON("/getsynonyms/" + encodeURIComponent(item.idword));
        if (current !== version || request !== detailVersion) return;
        message.textContent = rows.length ? "" : "ยังไม่มีคำไวพจน์สำหรับคำนี้";
        message.hidden = rows.length > 0;
        for (const row of rows) {
            const entry = document.createElement("div");
            entry.className = "synonym";
            entry.textContent = row.synonym;
            details.append(entry);
        }
    } catch {
        if (current === version && request === detailVersion)
            message.textContent = "โหลดคำไวพจน์ไม่สำเร็จ กรุณากลับไปเลือกคำอีกครั้ง";
    }
}

input.oninput = () => startSearch(300);
byId("searchform").onsubmit = event => {
    event.preventDefault();
    startSearch(0);
};
more.onclick = () => loadPage(version);
byId("backclick").onclick = () => {
    detailVersion++;
    showResults();
    grid.scrollTop = listScroll;
    selectedCard?.focus({ preventScroll: true });
    selectedCard?.scrollIntoView({ block: "nearest" });
};