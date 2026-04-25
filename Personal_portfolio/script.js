// ── SAVE & LOAD FROM LOCALSTORAGE ──
function saveToStorage(key, value) {
    try { localStorage.setItem(key, value); } catch(e) {}
}
function loadFromStorage(key) {
    try { return localStorage.getItem(key); } catch(e) { return null; }
}

// ── RESTORE ALL SAVED DATA ON PAGE LOAD ──
window.addEventListener('load', () => {
    // Restore profile photo
    const savedPhoto = loadFromStorage('profilePhoto');
    if (savedPhoto) document.getElementById('profileImg').src = savedPhoto;

    // Restore project images
    const projectCount = loadFromStorage('projectCount') || 0;
    for (let i = 0; i < projectCount; i++) {
        const data = loadFromStorage('project_' + i);
        if (data) {
            const p = JSON.parse(data);
            addProjectCard(p.title, p.desc, p.tech, p.imgSrc);
        }
    }

    // Restore cert images on default cards
    [0,1,2,3].forEach(i => {
        const img = loadFromStorage('certImg_' + i);
        if (img) {
            const cards = document.querySelectorAll('.cert-card');
            if (cards[i]) {
                const wrap = cards[i].querySelector('.cert-img-wrap');
                setImgInWrap(wrap, img, 'cert-upload-img');
                wrap.querySelector('.cert-placeholder') && wrap.querySelector('.cert-placeholder').remove();
            }
        }
    });

    // Restore added certs
    const certCount = loadFromStorage('certCount') || 0;
    for (let i = 0; i < certCount; i++) {
        const data = loadFromStorage('cert_' + i);
        if (data) {
            const c = JSON.parse(data);
            addCertCard(c.title, c.issuer, c.badge, c.imgSrc);
        }
    }

    // Restore project images on default cards
    [0,1].forEach(i => {
        const img = loadFromStorage('projectImg_' + i);
        if (img) {
            const cards = document.querySelectorAll('.project-card');
            if (cards[i]) {
                const wrap = cards[i].querySelector('.project-img-wrap');
                setImgInWrap(wrap, img, 'proj-upload-img');
                wrap.querySelector('.project-img-placeholder') && wrap.querySelector('.project-img-placeholder').remove();
            }
        }
    });
});

// ── SCROLL FADE-IN ──
const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible');
    });
}, { threshold: 0.12 });
document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// ── PROFILE PHOTO UPLOAD ──
function uploadProfilePhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
        document.getElementById('profileImg').src = ev.target.result;
        saveToStorage('profilePhoto', ev.target.result);
    };
    reader.readAsDataURL(file);
}

// ── HELPER: SET IMAGE IN A WRAP ──
function setImgInWrap(wrap, src, className) {
    let img = wrap.querySelector('img.' + className);
    if (!img) {
        img = document.createElement('img');
        img.className = className;
        img.style.cssText = 'width:100%;height:100%;object-fit:cover;position:absolute;inset:0';
        wrap.prepend(img);
    }
    img.src = src;
}

// ── PROJECT IMAGE UPLOAD (default cards) ──
function triggerProjectImage(wrap) {
    wrap.querySelector('.hidden-file').click();
}

function setProjectImg(e, input) {
    const file = e.target.files[0];
    if (!file) return;
    const wrap = input.closest('.project-img-wrap');
    const reader = new FileReader();
    reader.onload = ev => {
        wrap.querySelector('.project-img-placeholder') && wrap.querySelector('.project-img-placeholder').remove();
        setImgInWrap(wrap, ev.target.result, 'proj-upload-img');

        // Save which default project card this is
        const cards = Array.from(document.querySelectorAll('.project-card'));
        const cardIndex = cards.indexOf(input.closest('.project-card'));
        if (cardIndex >= 0) saveToStorage('projectImg_' + cardIndex, ev.target.result);
    };
    reader.readAsDataURL(file);
}

// ── CERT IMAGE UPLOAD (default cards) ──
function triggerCertImage(wrap) {
    wrap.querySelector('.hidden-file').click();
}

function setCertImg(e, input) {
    const file = e.target.files[0];
    if (!file) return;
    const wrap = input.closest('.cert-img-wrap');
    const reader = new FileReader();
    reader.onload = ev => {
        wrap.querySelector('.cert-placeholder') && wrap.querySelector('.cert-placeholder').remove();
        setImgInWrap(wrap, ev.target.result, 'cert-upload-img');

        // Save which default cert card this is
        const cards = Array.from(document.querySelectorAll('.cert-card'));
        const cardIndex = cards.indexOf(input.closest('.cert-card'));
        if (cardIndex >= 0) saveToStorage('certImg_' + cardIndex, ev.target.result);
    };
    reader.readAsDataURL(file);
}

// ── MODALS ──
function openProjectModal() { document.getElementById('projectModal').classList.add('open'); }
function openCertModal()    { document.getElementById('certModal').classList.add('open'); }
function closeModal(id)     { document.getElementById(id).classList.remove('open'); }

document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
        if (e.target === overlay) overlay.classList.remove('open');
    });
});

// ── ADD PROJECT CARD (reusable) ──
function addProjectCard(title, desc, tech, imgSrc) {
    const grid   = document.getElementById('projectsGrid');
    const addBtn = grid.querySelector('.add-project-card');
    const card   = document.createElement('div');
    card.className = 'project-card';

    const techTags = tech ? tech.split(',').map(t => `<span>${t.trim()}</span>`).join('') : '';
    const imgContent = imgSrc
        ? `<img src="${imgSrc}" style="width:100%;height:100%;object-fit:cover;" alt="${title}"/>`
        : `<span class="project-img-placeholder">💡</span>`;

    card.innerHTML = `
        <div class="project-img-wrap" onclick="triggerProjectImage(this)">
            ${imgContent}
            <div class="img-upload-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
                </svg>
                Upload Image
            </div>
            <input type="file" accept="image/*" class="hidden-file" style="display:none"
                   onchange="setProjectImg(event,this)"/>
        </div>
        <div class="project-body">
            <h3>${title}</h3>
            <p>${desc || 'No description provided.'}</p>
            <div class="project-tech">${techTags}</div>
        </div>`;

    grid.insertBefore(card, addBtn);
}

// ── ADD NEW PROJECT ──
function addProject() {
    const title    = document.getElementById('pTitle').value.trim();
    const desc     = document.getElementById('pDesc').value.trim();
    const tech     = document.getElementById('pTech').value.trim();
    const imgInput = document.getElementById('pImgInput');
    if (!title) { alert('Please enter a project title.'); return; }

    const doCreate = (imgSrc) => {
        addProjectCard(title, desc, tech, imgSrc);

        // Save to localStorage
        const count = parseInt(loadFromStorage('projectCount') || '0');
        saveToStorage('project_' + count, JSON.stringify({ title, desc, tech, imgSrc }));
        saveToStorage('projectCount', count + 1);

        closeModal('projectModal');
        ['pTitle','pDesc','pTech'].forEach(id => document.getElementById(id).value = '');
        document.getElementById('pImgInput').value = '';
    };

    if (imgInput.files[0]) {
        const reader = new FileReader();
        reader.onload = ev => doCreate(ev.target.result);
        reader.readAsDataURL(imgInput.files[0]);
    } else { doCreate(null); }
}

// ── ADD CERT CARD (reusable) ──
function addCertCard(title, issuer, badge, imgSrc) {
    const grid   = document.getElementById('certGrid');
    const addBtn = grid.querySelector('.add-cert-card');
    const card   = document.createElement('div');
    card.className = 'cert-card';

    const imgContent = imgSrc
        ? `<img src="${imgSrc}" style="width:100%;height:100%;object-fit:cover;" alt="${title}"/>`
        : `<span class="cert-placeholder">🎓</span>`;

    card.innerHTML = `
        <div class="cert-img-wrap" onclick="triggerCertImage(this)">
            ${imgContent}
            <div class="img-upload-btn">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/>
                </svg>
                Upload
            </div>
            <input type="file" accept="image/*" class="hidden-file" style="display:none"
                   onchange="setCertImg(event,this)"/>
        </div>
        <div class="cert-body">
            <h4>${title}</h4>
            <p>${issuer || ''}</p>
        </div>
        ${badge ? `<span class="cert-badge">${badge}</span>` : ''}`;

    grid.insertBefore(card, addBtn);
}

// ── ADD NEW CERTIFICATION ──
function addCert() {
    const title    = document.getElementById('cTitle').value.trim();
    const issuer   = document.getElementById('cIssuer').value.trim();
    const badge    = document.getElementById('cBadge').value.trim();
    const imgInput = document.getElementById('cImgInput');
    if (!title) { alert('Please enter a certification name.'); return; }

    const doCreate = (imgSrc) => {
        addCertCard(title, issuer, badge, imgSrc);

        // Save to localStorage
        const count = parseInt(loadFromStorage('certCount') || '0');
        saveToStorage('cert_' + count, JSON.stringify({ title, issuer, badge, imgSrc }));
        saveToStorage('certCount', count + 1);

        closeModal('certModal');
        ['cTitle','cIssuer','cBadge'].forEach(id => document.getElementById(id).value = '');
        document.getElementById('cImgInput').value = '';
    };

    if (imgInput.files[0]) {
        const reader = new FileReader();
        reader.onload = ev => doCreate(ev.target.result);
        reader.readAsDataURL(imgInput.files[0]);
    } else { doCreate(null); }
}