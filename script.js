
const state = {
  template: 1,
  name: '',
  photo: '',
  email: '',
  phone: '',
  address: '',
  linkedin: '',
  summary: '',
  education:   [],  // [{ id, degree, institute, year, grade }]
  skills:      [],  // [{ id, name, level }]
  experience:  [],  // [{ id, company, title, duration, desc }]
  projects:    [],  // [{ id, title, tech, desc }]
  certs:       [],  // [{ id, title, desc }]
};

const TEMPLATE_NAMES = {
  1: 'Sidebar Modern',
  2: 'Classic Professional',
  3: 'Minimal Clean',
  4: 'Creative Skills',
  5: 'Compact One-Page',
};

const SKILL_LEVEL_WIDTH = {
  Beginner:     '35%',
  Intermediate: '60%',
  Advanced:     '85%',
  Expert:       '100%',
};


document.addEventListener('DOMContentLoaded', () => {
  initLandingPage();
  initTemplateCards();
  initPersonalInfo();
  initSummary();
  initDynamicSections();
  initButtons();
  // Seed one default entry per section
  addEducation();
  addSkill();
  addExperience();
  addProject();
  addCert();
  renderPreview();
});


   
function initLandingPage() {
  const landing = document.getElementById('landingPage');
  const builder = document.getElementById('builderPage');

  function showBuilder() {
    landing.classList.add('d-none');
    builder.classList.remove('d-none');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function showLanding() {
    builder.classList.add('d-none');
    landing.classList.remove('d-none');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.getElementById('landingStartBtn').addEventListener('click', showBuilder);
  document.getElementById('heroStartBtn').addEventListener('click', showBuilder);
  document.getElementById('ctaStartBtn').addEventListener('click', showBuilder);
  document.getElementById('backToLandingBtn').addEventListener('click', showLanding);
}


function initTemplateCards() {
  document.querySelectorAll('.template-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.template-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      state.template = parseInt(card.dataset.template);
      document.getElementById('templateBadge').textContent =
        `Template ${state.template} — ${TEMPLATE_NAMES[state.template]}`;
      renderPreview();
    });
  });
}


function initPersonalInfo() {
  bindInput('fullName', v => { state.name    = v; });
  bindInput('email',    v => { state.email   = v; });
  bindInput('phone',    v => { state.phone   = v; });
  bindInput('address',  v => { state.address = v; });
  bindInput('linkedin', v => { state.linkedin = v; });

  document.getElementById('profilePhoto').addEventListener('change', function () {
    const file = this.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      state.photo = e.target.result;
      const thumb = document.getElementById('photoPreviewThumb');
      const wrap  = document.getElementById('photoPreviewWrap');
      thumb.src = state.photo;
      wrap.classList.remove('d-none');
      renderPreview();
    };
    reader.readAsDataURL(file);
  });
}

function bindInput(id, setter) {
  const el = document.getElementById(id);
  if (!el) return;
  el.addEventListener('input', () => { setter(el.value.trim()); renderPreview(); });
}


function initSummary() {
  const textarea = document.getElementById('summary');
  const counter  = document.getElementById('summaryCount');
  textarea.addEventListener('input', () => {
    state.summary = textarea.value;
    counter.textContent = textarea.value.length;
    renderPreview();
  });
}


function initDynamicSections() {
  document.getElementById('addEducationBtn') .addEventListener('click', addEducation);
  document.getElementById('addSkillBtn')     .addEventListener('click', addSkill);
  document.getElementById('addExperienceBtn').addEventListener('click', addExperience);
  document.getElementById('addProjectBtn')   .addEventListener('click', addProject);
  document.getElementById('addCertBtn')      .addEventListener('click', addCert);
}

/* ---- EDUCATION ---- */
function addEducation() {
  const id = Date.now();
  state.education.push({ id, degree: '', institute: '', year: '', grade: '' });
  renderEducationForm();
}
function removeEducation(id) {
  state.education = state.education.filter(e => e.id !== id);
  renderEducationForm();
  renderPreview();
}
function renderEducationForm() {
  const container = document.getElementById('educationContainer');
  container.innerHTML = '';
  state.education.forEach(edu => {
    const div = document.createElement('div');
    div.className = 'entry-card';
    div.innerHTML = `
      <button class="btn-remove" onclick="removeEducation(${edu.id})" title="Remove"><i class="bi bi-x"></i></button>
      <div class="row g-2">
        <div class="col-12">
          <label class="form-label">Degree / Qualification</label>
          <input type="text" class="form-control custom-input" placeholder="e.g. B.Sc. Computer Science"
            value="${escHtml(edu.degree)}"
            oninput="updateEdu(${edu.id},'degree',this.value)" />
        </div>
        <div class="col-12">
          <label class="form-label">Institute Name</label>
          <input type="text" class="form-control custom-input" placeholder="University / College name"
            value="${escHtml(edu.institute)}"
            oninput="updateEdu(${edu.id},'institute',this.value)" />
        </div>
        <div class="col-6">
          <label class="form-label">Year of Completion</label>
          <!-- type="number" + pattern ensures only digits are accepted -->
          <input type="number" class="form-control custom-input year-input"
            placeholder="2024" min="1900" max="2099" step="1"
            value="${escHtml(edu.year)}"
            oninput="validateYear(this); updateEdu(${edu.id},'year',this.value)"
            onkeypress="return isNumberKey(event)" />
          <div class="year-error d-none" style="font-size:0.68rem;color:#e05070;margin-top:0.2rem;">Numbers only (e.g. 2024)</div>
        </div>
        <div class="col-6">
          <label class="form-label">Grade / Percentage</label>
          <input type="text" class="form-control custom-input" placeholder="3.8 GPA / 92%"
            value="${escHtml(edu.grade)}"
            oninput="updateEdu(${edu.id},'grade',this.value)" />
        </div>
      </div>
    `;
    container.appendChild(div);
  });
}
function updateEdu(id, field, value) {
  const e = state.education.find(e => e.id === id);
  if (e) { e[field] = value; renderPreview(); }
}


function validateYear(input) {
  const errorEl = input.closest('.entry-card').querySelector('.year-error');
  const cleaned = input.value.replace(/\D/g, '');
  if (input.value !== cleaned) {
    input.value = cleaned;
  }
  if (input.value && !/^\d{1,4}$/.test(input.value)) {
    errorEl.classList.remove('d-none');
    input.classList.add('is-invalid');
  } else {
    errorEl.classList.add('d-none');
    input.classList.remove('is-invalid');
  }
}


function isNumberKey(evt) {
  const charCode = (evt.which) ? evt.which : evt.keyCode;
  // Allow: digits (48-57), numpad (96-105), backspace, delete, arrow keys
  if (charCode > 31 && (charCode < 48 || charCode > 57) && (charCode < 96 || charCode > 105)) {
    return false;
  }
  return true;
}

/* ---- SKILLS ---- */
function addSkill() {
  const id = Date.now();
  state.skills.push({ id, name: '', level: 'Intermediate' });
  renderSkillsForm();
}
function removeSkill(id) {
  state.skills = state.skills.filter(s => s.id !== id);
  renderSkillsForm();
  renderPreview();
}
function renderSkillsForm() {
  const container = document.getElementById('skillsContainer');
  container.innerHTML = '';
  state.skills.forEach(sk => {
    const div = document.createElement('div');
    div.className = 'skill-entry';
    div.innerHTML = `
      <input type="text" class="form-control custom-input" placeholder="e.g. JavaScript"
        value="${escHtml(sk.name)}"
        oninput="updateSkill(${sk.id},'name',this.value)" />
      <select class="form-select custom-input" onchange="updateSkill(${sk.id},'level',this.value)">
        ${['Beginner','Intermediate','Advanced','Expert'].map(l =>
          `<option value="${l}" ${sk.level === l ? 'selected' : ''}>${l}</option>`
        ).join('')}
      </select>
      <button class="btn-remove-skill" onclick="removeSkill(${sk.id})" title="Remove"><i class="bi bi-x-lg"></i></button>
    `;
    container.appendChild(div);
  });
}
function updateSkill(id, field, value) {
  const e = state.skills.find(s => s.id === id);
  if (e) { e[field] = value; renderPreview(); }
}

/* ---- WORK EXPERIENCE ---- */
function addExperience() {
  const id = Date.now();
  state.experience.push({ id, company: '', title: '', duration: '', desc: '' });
  renderExperienceForm();
}
function removeExperience(id) {
  state.experience = state.experience.filter(e => e.id !== id);
  renderExperienceForm();
  renderPreview();
}
function renderExperienceForm() {
  const container = document.getElementById('experienceContainer');
  container.innerHTML = '';
  state.experience.forEach(exp => {
    const div = document.createElement('div');
    div.className = 'entry-card';
    div.innerHTML = `
      <button class="btn-remove" onclick="removeExperience(${exp.id})" title="Remove"><i class="bi bi-x"></i></button>
      <div class="row g-2">
        <div class="col-6">
          <label class="form-label">Company Name</label>
          <input type="text" class="form-control custom-input" placeholder="Acme Corp"
            value="${escHtml(exp.company)}"
            oninput="updateExp(${exp.id},'company',this.value)" />
        </div>
        <div class="col-6">
          <label class="form-label">Job Title</label>
          <input type="text" class="form-control custom-input" placeholder="Software Engineer"
            value="${escHtml(exp.title)}"
            oninput="updateExp(${exp.id},'title',this.value)" />
        </div>
        <div class="col-12">
          <label class="form-label">Duration</label>
          <input type="text" class="form-control custom-input" placeholder="Jan 2022 – Present"
            value="${escHtml(exp.duration)}"
            oninput="updateExp(${exp.id},'duration',this.value)" />
        </div>
        <div class="col-12">
          <label class="form-label">Responsibilities / Description</label>
          <textarea class="form-control custom-input" rows="2"
            placeholder="Describe your responsibilities..."
            oninput="updateExp(${exp.id},'desc',this.value)">${escHtml(exp.desc)}</textarea>
        </div>
      </div>
    `;
    container.appendChild(div);
  });
}
function updateExp(id, field, value) {
  const e = state.experience.find(e => e.id === id);
  if (e) { e[field] = value; renderPreview(); }
}

/* ---- PROJECTS ---- */
function addProject() {
  const id = Date.now();
  state.projects.push({ id, title: '', tech: '', desc: '' });
  renderProjectsForm();
}
function removeProject(id) {
  state.projects = state.projects.filter(p => p.id !== id);
  renderProjectsForm();
  renderPreview();
}
function renderProjectsForm() {
  const container = document.getElementById('projectsContainer');
  container.innerHTML = '';
  state.projects.forEach(proj => {
    const div = document.createElement('div');
    div.className = 'entry-card';
    div.innerHTML = `
      <button class="btn-remove" onclick="removeProject(${proj.id})" title="Remove"><i class="bi bi-x"></i></button>
      <div class="row g-2">
        <div class="col-12">
          <label class="form-label">Project Title</label>
          <input type="text" class="form-control custom-input" placeholder="My Awesome Project"
            value="${escHtml(proj.title)}"
            oninput="updateProj(${proj.id},'title',this.value)" />
        </div>
        <div class="col-12">
          <label class="form-label">Technologies Used</label>
          <input type="text" class="form-control custom-input" placeholder="React, Node.js, PostgreSQL"
            value="${escHtml(proj.tech)}"
            oninput="updateProj(${proj.id},'tech',this.value)" />
        </div>
        <div class="col-12">
          <label class="form-label">Description</label>
          <textarea class="form-control custom-input" rows="2"
            placeholder="Brief description of the project..."
            oninput="updateProj(${proj.id},'desc',this.value)">${escHtml(proj.desc)}</textarea>
        </div>
      </div>
    `;
    container.appendChild(div);
  });
}
function updateProj(id, field, value) {
  const e = state.projects.find(p => p.id === id);
  if (e) { e[field] = value; renderPreview(); }
}

/* ---- CERTIFICATIONS ---- */
function addCert() {
  const id = Date.now();
  state.certs.push({ id, title: '', desc: '' });
  renderCertsForm();
}
function removeCert(id) {
  state.certs = state.certs.filter(c => c.id !== id);
  renderCertsForm();
  renderPreview();
}
function renderCertsForm() {
  const container = document.getElementById('certificationsContainer');
  container.innerHTML = '';
  state.certs.forEach(cert => {
    const div = document.createElement('div');
    div.className = 'entry-card';
    div.innerHTML = `
      <button class="btn-remove" onclick="removeCert(${cert.id})" title="Remove"><i class="bi bi-x"></i></button>
      <div class="row g-2">
        <div class="col-12">
          <label class="form-label">Certificate / Award Title</label>
          <input type="text" class="form-control custom-input" placeholder="AWS Certified Solutions Architect"
            value="${escHtml(cert.title)}"
            oninput="updateCert(${cert.id},'title',this.value)" />
        </div>
        <div class="col-12">
          <label class="form-label">Short Description</label>
          <input type="text" class="form-control custom-input" placeholder="Issued by Amazon, 2023"
            value="${escHtml(cert.desc)}"
            oninput="updateCert(${cert.id},'desc',this.value)" />
        </div>
      </div>
    `;
    container.appendChild(div);
  });
}
function updateCert(id, field, value) {
  const e = state.certs.find(c => c.id === id);
  if (e) { e[field] = value; renderPreview(); }
}

/* ============================================================
   BUTTONS — Download + Clear
   ============================================================ */
function initButtons() {
  document.getElementById('downloadPdfBtn').addEventListener('click', downloadPDF);
  document.getElementById('clearFormBtn').addEventListener('click', clearForm);
}

function downloadPDF() {
  const element = document.getElementById('resumePreview');
  const opt = {
    margin:      [0.3, 0.3, 0.3, 0.3],
    filename:    `${state.name || 'resume'}.pdf`,
    image:       { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, logging: false },
    jsPDF:       { unit: 'in', format: 'a4', orientation: 'portrait' },
    pagebreak:   { mode: ['avoid-all', 'css', 'legacy'] },
  };
  html2pdf().set(opt).from(element).save();
}

function clearForm() {
  if (!confirm('Clear all fields and start fresh?')) return;
  ['fullName','email','phone','address','linkedin'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('summary').value = '';
  document.getElementById('summaryCount').textContent = '0';
  document.getElementById('profilePhoto').value = '';
  document.getElementById('photoPreviewThumb').src = '';
  document.getElementById('photoPreviewWrap').classList.add('d-none');

  Object.assign(state, {
    name:'', photo:'', email:'', phone:'', address:'', linkedin:'', summary:'',
    education:[], skills:[], experience:[], projects:[], certs:[],
  });

  renderEducationForm();
  renderSkillsForm();
  renderExperienceForm();
  renderProjectsForm();
  renderCertsForm();

  addEducation(); addSkill(); addExperience(); addProject(); addCert();
  renderPreview();
}


function renderPreview() {
  const container = document.getElementById('resumePreview');

  const hasContent = state.name || state.email || state.summary
    || state.education.some(e => e.degree || e.institute)
    || state.skills.some(s => s.name)
    || state.experience.some(e => e.company || e.title)
    || state.projects.some(p => p.title);

  if (!hasContent) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon"><i class="bi bi-file-earmark-text"></i></div>
        <p class="empty-title">Your resume awaits!</p>
        <p class="empty-sub">Fill in your details on the left<br>and watch your resume appear here.</p>
      </div>`;
    return;
  }

  switch (state.template) {
    case 1: container.innerHTML = renderTemplate1(); break;
    case 2: container.innerHTML = renderTemplate2(); break;
    case 3: container.innerHTML = renderTemplate3(); break;
    case 4: container.innerHTML = renderTemplate4(); break;
    case 5: container.innerHTML = renderTemplate5(); break;
    default: container.innerHTML = renderTemplate1();
  }
}



function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function eduEntries(titleCls, subCls, descCls) {
  return state.education.filter(e => e.degree || e.institute).map(e => `
    <div class="resume-entry">
      <p class="${titleCls}">${escHtml(e.degree)}</p>
      <p class="${subCls}">${escHtml(e.institute)}${e.year ? ' &middot; ' + escHtml(e.year) : ''}</p>
      ${e.grade ? `<p class="${descCls}">Grade: ${escHtml(e.grade)}</p>` : ''}
    </div>`).join('');
}
function expEntries(titleCls, subCls, descCls) {
  return state.experience.filter(e => e.company || e.title).map(e => `
    <div class="resume-entry">
      <p class="${titleCls}">${escHtml(e.title)}${e.company ? ' — ' + escHtml(e.company) : ''}</p>
      ${e.duration ? `<p class="${subCls}">${escHtml(e.duration)}</p>` : ''}
      ${e.desc ? `<p class="${descCls}">${escHtml(e.desc)}</p>` : ''}
    </div>`).join('');
}
function projEntries(titleCls, subCls, descCls) {
  return state.projects.filter(p => p.title).map(p => `
    <div class="resume-entry">
      <p class="${titleCls}">${escHtml(p.title)}</p>
      ${p.tech ? `<p class="${subCls}">Tech: ${escHtml(p.tech)}</p>` : ''}
      ${p.desc ? `<p class="${descCls}">${escHtml(p.desc)}</p>` : ''}
    </div>`).join('');
}
function certEntries(titleCls, descCls) {
  return state.certs.filter(c => c.title).map(c => `
    <div class="resume-entry">
      <p class="${titleCls}">${escHtml(c.title)}</p>
      ${c.desc ? `<p class="${descCls}">${escHtml(c.desc)}</p>` : ''}
    </div>`).join('');
}


function renderTemplate1() {
  const skills = state.skills.filter(s => s.name);
  return `
  <div class="tmpl-1-wrap">
    <div class="tmpl-1-sidebar">
      ${state.photo ? `<img src="${state.photo}" class="res-photo" alt="Profile" />` : ''}
      <div class="res-name">${escHtml(state.name) || 'Your Name'}</div>
      <div>
        <div class="sidebar-section-title">Contact</div>
        ${state.email    ? `<div class="res-contact-item"><i class="bi bi-envelope"></i><span>${escHtml(state.email)}</span></div>` : ''}
        ${state.phone    ? `<div class="res-contact-item"><i class="bi bi-telephone"></i><span>${escHtml(state.phone)}</span></div>` : ''}
        ${state.address  ? `<div class="res-contact-item"><i class="bi bi-geo-alt"></i><span>${escHtml(state.address)}</span></div>` : ''}
        ${state.linkedin ? `<div class="res-contact-item"><i class="bi bi-linkedin"></i><span>${escHtml(state.linkedin)}</span></div>` : ''}
      </div>
      ${skills.length ? `
      <div>
        <div class="sidebar-section-title">Skills</div>
        ${skills.map(s => `<span class="skill-chip">${escHtml(s.name)}</span>`).join('')}
      </div>` : ''}
      ${state.certs.filter(c=>c.title).length ? `
      <div>
        <div class="sidebar-section-title">Certifications</div>
        ${certEntries('resume-entry-title','resume-entry-desc')}
      </div>` : ''}
    </div>
    <div class="tmpl-1-main">
      ${state.summary ? `
      <div class="main-section">
        <div class="main-section-title">Professional Summary</div>
        <p class="res-summary">${escHtml(state.summary)}</p>
      </div>` : ''}
      ${state.experience.filter(e=>e.company||e.title).length ? `
      <div class="main-section">
        <div class="main-section-title">Work Experience</div>
        ${expEntries('resume-entry-title','resume-entry-sub','resume-entry-desc')}
      </div>` : ''}
      ${state.education.filter(e=>e.degree||e.institute).length ? `
      <div class="main-section">
        <div class="main-section-title">Education</div>
        ${eduEntries('resume-entry-title','resume-entry-sub','resume-entry-desc')}
      </div>` : ''}
      ${state.projects.filter(p=>p.title).length ? `
      <div class="main-section">
        <div class="main-section-title">Projects</div>
        ${projEntries('resume-entry-title','resume-entry-sub','resume-entry-desc')}
      </div>` : ''}
    </div>
  </div>`;
}

function renderTemplate2() {
  const skills = state.skills.filter(s => s.name);
  return `
  <div class="tmpl-2-wrap">
    <div class="tmpl-2-header">
      ${state.photo ? `<img src="${state.photo}" class="res-photo" alt="Profile"/>` : ''}
      <div class="header-text">
        <p class="res-name">${escHtml(state.name) || 'Your Name'}</p>
        <div class="res-contact-row">
          ${state.email    ? `<span class="res-contact-item"><i class="bi bi-envelope"></i> ${escHtml(state.email)}</span>` : ''}
          ${state.phone    ? `<span class="res-contact-item"><i class="bi bi-telephone"></i> ${escHtml(state.phone)}</span>` : ''}
          ${state.address  ? `<span class="res-contact-item"><i class="bi bi-geo-alt"></i> ${escHtml(state.address)}</span>` : ''}
          ${state.linkedin ? `<span class="res-contact-item"><i class="bi bi-linkedin"></i> ${escHtml(state.linkedin)}</span>` : ''}
        </div>
      </div>
    </div>
    <div class="tmpl-2-body">
      <div class="col-left">
        ${state.summary ? `<div><div class="tmpl-2-section-title">Summary</div><p class="tmpl-2-summary">${escHtml(state.summary)}</p></div>` : ''}
        ${state.experience.filter(e=>e.company||e.title).length ? `
        <div><div class="tmpl-2-section-title">Work Experience</div>
        ${expEntries('resume-entry-title','resume-entry-sub','resume-entry-desc')}</div>` : ''}
        ${state.projects.filter(p=>p.title).length ? `
        <div><div class="tmpl-2-section-title">Projects</div>
        ${projEntries('resume-entry-title','resume-entry-sub','resume-entry-desc')}</div>` : ''}
      </div>
      <div class="col-right">
        ${state.education.filter(e=>e.degree||e.institute).length ? `
        <div><div class="tmpl-2-section-title">Education</div>
        ${eduEntries('resume-entry-title','resume-entry-sub','resume-entry-desc')}</div>` : ''}
        ${skills.length ? `
        <div><div class="tmpl-2-section-title">Skills</div>
        <div style="margin-bottom:0.7rem;">${skills.map(s=>`<span class="tmpl-2-skill-chip">${escHtml(s.name)}</span>`).join('')}</div></div>` : ''}
        ${state.certs.filter(c=>c.title).length ? `
        <div><div class="tmpl-2-section-title">Certifications</div>
        ${certEntries('resume-entry-title','resume-entry-desc')}</div>` : ''}
      </div>
    </div>
  </div>`;
}


function renderTemplate3() {
  const skills = state.skills.filter(s => s.name);
  return `
  <div class="tmpl-3-wrap">
    <div class="tmpl-3-header">
      ${state.photo ? `<img src="${state.photo}" class="tmpl-3-photo" alt="Profile"/>` : ''}
      <h1 class="tmpl-3-name">${escHtml(state.name) || 'Your Name'}</h1>
      <div class="tmpl-3-contact">
        ${state.email    ? `<span class="tmpl-3-contact-item"><i class="bi bi-envelope"></i> ${escHtml(state.email)}</span>` : ''}
        ${state.phone    ? `<span class="tmpl-3-contact-item"><i class="bi bi-telephone"></i> ${escHtml(state.phone)}</span>` : ''}
        ${state.address  ? `<span class="tmpl-3-contact-item"><i class="bi bi-geo-alt"></i> ${escHtml(state.address)}</span>` : ''}
        ${state.linkedin ? `<span class="tmpl-3-contact-item"><i class="bi bi-linkedin"></i> ${escHtml(state.linkedin)}</span>` : ''}
      </div>
    </div>
    <div class="tmpl-3-divider"></div>
    ${state.summary ? `<div class="tmpl-3-section"><div class="tmpl-3-section-title">Professional Summary</div><p class="tmpl-3-summary">${escHtml(state.summary)}</p></div>` : ''}
    ${state.experience.filter(e=>e.company||e.title).length ? `<div class="tmpl-3-section"><div class="tmpl-3-section-title">Work Experience</div>${expEntries('resume-entry-title','resume-entry-sub','resume-entry-desc')}</div>` : ''}
    ${state.education.filter(e=>e.degree||e.institute).length ? `<div class="tmpl-3-section"><div class="tmpl-3-section-title">Education</div>${eduEntries('resume-entry-title','resume-entry-sub','resume-entry-desc')}</div>` : ''}
    ${skills.length ? `<div class="tmpl-3-section"><div class="tmpl-3-section-title">Skills</div><div>${skills.map(s=>`<span class="tmpl-3-skill-chip">${escHtml(s.name)}</span>`).join('')}</div></div>` : ''}
    ${state.projects.filter(p=>p.title).length ? `<div class="tmpl-3-section"><div class="tmpl-3-section-title">Projects</div>${projEntries('resume-entry-title','resume-entry-sub','resume-entry-desc')}</div>` : ''}
    ${state.certs.filter(c=>c.title).length ? `<div class="tmpl-3-section"><div class="tmpl-3-section-title">Certifications &amp; Achievements</div>${certEntries('resume-entry-title','resume-entry-desc')}</div>` : ''}
  </div>`;
}


function renderTemplate4() {
  const skills = state.skills.filter(s => s.name);
  const bars = skills.map(s => {
    const w = SKILL_LEVEL_WIDTH[s.level] || '60%';
    return `
    <div class="skill-progress-wrap">
      <div class="skill-progress-name">${escHtml(s.name)} <span style="font-size:0.58rem;font-weight:400;color:#888;">${s.level}</span></div>
      <div class="skill-progress-bar"><div class="skill-progress-fill" style="width:${w};"></div></div>
    </div>`;
  }).join('');

  return `
  <div class="tmpl-4-wrap">
    <div class="tmpl-4-sidebar">
      ${state.photo ? `<img src="${state.photo}" class="res-photo" alt="Profile"/>` : ''}
      <div class="res-name">${escHtml(state.name) || 'Your Name'}</div>
      <div>
        <div class="sidebar-section-title">Contact</div>
        ${state.email    ? `<div class="res-contact-item"><i class="bi bi-envelope"></i>${escHtml(state.email)}</div>` : ''}
        ${state.phone    ? `<div class="res-contact-item"><i class="bi bi-telephone"></i>${escHtml(state.phone)}</div>` : ''}
        ${state.address  ? `<div class="res-contact-item"><i class="bi bi-geo-alt"></i>${escHtml(state.address)}</div>` : ''}
        ${state.linkedin ? `<div class="res-contact-item"><i class="bi bi-linkedin"></i>${escHtml(state.linkedin)}</div>` : ''}
      </div>
      ${skills.length ? `<div><div class="sidebar-section-title">Skills</div>${bars}</div>` : ''}
      ${state.certs.filter(c=>c.title).length ? `<div><div class="sidebar-section-title">Certifications</div>${certEntries('resume-entry-title','resume-entry-desc')}</div>` : ''}
    </div>
    <div class="tmpl-4-main">
      ${state.summary ? `<div class="tmpl-4-main-section"><div class="tmpl-4-main-title">Professional Summary</div><p class="tmpl-4-summary">${escHtml(state.summary)}</p></div>` : ''}
      ${state.experience.filter(e=>e.company||e.title).length ? `<div class="tmpl-4-main-section"><div class="tmpl-4-main-title">Work Experience</div>${expEntries('resume-entry-title','resume-entry-sub','resume-entry-desc')}</div>` : ''}
      ${state.education.filter(e=>e.degree||e.institute).length ? `<div class="tmpl-4-main-section"><div class="tmpl-4-main-title">Education</div>${eduEntries('resume-entry-title','resume-entry-sub','resume-entry-desc')}</div>` : ''}
      ${state.projects.filter(p=>p.title).length ? `<div class="tmpl-4-main-section"><div class="tmpl-4-main-title">Projects</div>${projEntries('resume-entry-title','resume-entry-sub','resume-entry-desc')}</div>` : ''}
    </div>
  </div>`;
}

function renderTemplate5() {
  const skills = state.skills.filter(s => s.name);
  const compactEdu = state.education.filter(e=>e.degree||e.institute).map(e => `
    <div class="tmpl-5-entry">
      <p class="tmpl-5-entry-title">${escHtml(e.degree)}</p>
      <p class="tmpl-5-entry-sub">${escHtml(e.institute)}${e.year ? ' · ' + escHtml(e.year) : ''}${e.grade ? ' · ' + escHtml(e.grade) : ''}</p>
    </div>`).join('');
  const compactExp = state.experience.filter(e=>e.company||e.title).map(e => `
    <div class="tmpl-5-entry">
      <p class="tmpl-5-entry-title">${escHtml(e.title)}</p>
      <p class="tmpl-5-entry-sub">${escHtml(e.company)}${e.duration ? ' · ' + escHtml(e.duration) : ''}</p>
      ${e.desc ? `<p class="tmpl-5-entry-desc">${escHtml(e.desc)}</p>` : ''}
    </div>`).join('');
  const compactProj = state.projects.filter(p=>p.title).map(p => `
    <div class="tmpl-5-entry">
      <p class="tmpl-5-entry-title">${escHtml(p.title)}</p>
      ${p.tech ? `<p class="tmpl-5-entry-sub">${escHtml(p.tech)}</p>` : ''}
      ${p.desc ? `<p class="tmpl-5-entry-desc">${escHtml(p.desc)}</p>` : ''}
    </div>`).join('');
  const compactCert = state.certs.filter(c=>c.title).map(c => `
    <div class="tmpl-5-entry">
      <p class="tmpl-5-entry-title">${escHtml(c.title)}</p>
      ${c.desc ? `<p class="tmpl-5-entry-sub">${escHtml(c.desc)}</p>` : ''}
    </div>`).join('');

  return `
  <div class="tmpl-5-wrap">
    <div class="tmpl-5-header">
      ${state.photo ? `<img src="${state.photo}" class="res-photo" alt="Profile"/>` : ''}
      <div class="header-text">
        <p class="tmpl-5-name">${escHtml(state.name) || 'Your Name'}</p>
        <div class="tmpl-5-contact">
          ${state.email    ? `<span class="tmpl-5-contact-item"><i class="bi bi-envelope"></i> ${escHtml(state.email)}</span>` : ''}
          ${state.phone    ? `<span class="tmpl-5-contact-item"><i class="bi bi-telephone"></i> ${escHtml(state.phone)}</span>` : ''}
          ${state.address  ? `<span class="tmpl-5-contact-item"><i class="bi bi-geo-alt"></i> ${escHtml(state.address)}</span>` : ''}
          ${state.linkedin ? `<span class="tmpl-5-contact-item"><i class="bi bi-linkedin"></i> ${escHtml(state.linkedin)}</span>` : ''}
        </div>
      </div>
    </div>
    ${state.summary ? `<div class="tmpl-5-section" style="margin-bottom:0.7rem;"><div class="tmpl-5-section-title">Summary</div><p class="tmpl-5-summary">${escHtml(state.summary)}</p></div>` : ''}
    <div class="tmpl-5-grid">
      <div>
        ${compactExp ? `<div class="tmpl-5-section"><div class="tmpl-5-section-title">Experience</div>${compactExp}</div>` : ''}
        ${compactProj ? `<div class="tmpl-5-section"><div class="tmpl-5-section-title">Projects</div>${compactProj}</div>` : ''}
      </div>
      <div>
        ${compactEdu ? `<div class="tmpl-5-section"><div class="tmpl-5-section-title">Education</div>${compactEdu}</div>` : ''}
        ${skills.length ? `<div class="tmpl-5-section"><div class="tmpl-5-section-title">Skills</div><div>${skills.map(s=>`<span class="tmpl-5-chip">${escHtml(s.name)}</span>`).join('')}</div></div>` : ''}
        ${compactCert ? `<div class="tmpl-5-section"><div class="tmpl-5-section-title">Certifications</div>${compactCert}</div>` : ''}
      </div>
    </div>
  </div>`;
}
