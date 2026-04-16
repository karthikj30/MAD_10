// Register service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch((err) => {
      console.warn('SW registration failed:', err);
    });
  });
}

// Simple notes stored in localStorage
const NOTES_KEY = 'noted.notes.v1';
let notes = [];
let filter = 'all';

const els = {
  noteInput: document.getElementById('note-input'),
  category: document.getElementById('category-select'),
  addBtn: document.getElementById('add-btn'),
  notesList: document.getElementById('notes-list'),
  totalCount: document.getElementById('total-count'),
  activeCount: document.getElementById('active-count'),
  doneCount: document.getElementById('done-count'),
  tabs: Array.from(document.querySelectorAll('.tab'))
};

function loadNotes(){
  try{ notes = JSON.parse(localStorage.getItem(NOTES_KEY))||[] }catch(e){ notes = [] }
}

function saveNotes(){ localStorage.setItem(NOTES_KEY, JSON.stringify(notes)) }

function render(){
  const list = notes.slice().filter(n => {
    if(filter==='all') return true;
    if(filter==='active') return !n.done;
    if(filter==='done') return n.done;
  });

  els.notesList.innerHTML = '';
  if(list.length===0){
    els.notesList.innerHTML = '<p class="empty">No notes yet. Add something above.</p>';
  } else {
    list.forEach(n=>{
      const div = document.createElement('div');
      div.className = 'note';
      div.innerHTML = `
        <div class="left">
          <input type="checkbox" ${n.done? 'checked':''} data-id="${n.id}" class="toggle"> 
          <div>
            <div class="title">${escapeHtml(n.text)}</div>
            <div class="meta">${escapeHtml(n.category)} • ${new Date(n.created).toLocaleString()}</div>
          </div>
        </div>
        <div class="actions">
          <button class="btn-ghost delete" data-id="${n.id}">Delete</button>
        </div>
      `;
      els.notesList.appendChild(div);
    });
  }

  const total = notes.length;
  const done = notes.filter(n=>n.done).length;
  els.totalCount.textContent = total;
  els.activeCount.textContent = total - done;
  els.doneCount.textContent = done;

  // wire up events for new DOM
  Array.from(document.querySelectorAll('.toggle')).forEach(cb=>{
    cb.addEventListener('change', (e)=>{
      const id = e.target.getAttribute('data-id');
      toggleDone(id);
    });
  });
  Array.from(document.querySelectorAll('.delete')).forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const id = e.target.getAttribute('data-id');
      deleteNote(id);
    });
  });
}

function addNote(){
  const text = (els.noteInput.value||'').trim();
  const category = els.category.value || 'personal';
  if(!text) return;
  notes.unshift({ id:Date.now().toString(36), text, category, done:false, created: Date.now() });
  saveNotes();
  els.noteInput.value='';
  render();
}

function toggleDone(id){
  const i = notes.findIndex(n=>n.id===id);
  if(i>-1){ notes[i].done = !notes[i].done; saveNotes(); render(); }
}

function deleteNote(id){
  notes = notes.filter(n=>n.id!==id);
  saveNotes(); render();
}

function setFilter(f){
  filter = f;
  els.tabs.forEach(t=>t.classList.toggle('active', t.dataset.filter===f));
  render();
}

function escapeHtml(s){ return s.replace(/[&<>"']/g, (c)=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c])) }

els.addBtn.addEventListener('click', (e)=>{ e.preventDefault(); addNote(); });
els.noteInput.addEventListener('keydown', (e)=>{ if(e.key==='Enter') addNote(); });
els.tabs.forEach(t=>t.addEventListener('click', ()=>setFilter(t.dataset.filter)));

// Init
document.getElementById('today').textContent = new Date().toLocaleDateString(undefined, {weekday:'short', month:'short', day:'numeric'});
loadNotes(); render();
