(function(){
  'use strict';

  const STORAGE_KEY = 'bookshelf_app_books_v1';

  /** @type {Array<{id:number,title:string,author:string,year:number,isComplete:boolean}>} */
  let books = [];

  const els = {
    form: document.getElementById('bookForm'),
    title: document.getElementById('title'),
    author: document.getElementById('author'),
    year: document.getElementById('year'),
    isComplete: document.getElementById('isComplete'),
    incompleteList: document.getElementById('incompleteList'),
    completeList: document.getElementById('completeList')
  };

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      books = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(books)) books = [];
    } catch(_) {
      books = [];
    }
  }

  function uid(){ return Date.now() + Math.floor(Math.random()*1000); }

  function addBook(data){
    books.push({ id: uid(), ...data });
    save();
    render();
  }

  function removeBook(id){
    books = books.filter(b => b.id !== id);
    save();
    render();
  }

  function toggleStatus(id){
    const b = books.find(b => b.id === id);
    if (!b) return;
    b.isComplete = !b.isComplete;
    save();
    render();
  }

  function createItem({id,title,author,year,isComplete}){
    // Kontainer utama mengikuti template penilaian
    const container = document.createElement('div');
    container.className = 'book-item';
    container.setAttribute('data-bookid', String(id));
    container.setAttribute('data-testid', 'bookItem');

    const meta = document.createElement('div');
    meta.className = 'book-meta';

    const titleEl = document.createElement('h3');
    titleEl.className = 'book-title';
    titleEl.setAttribute('data-testid', 'bookItemTitle');
    titleEl.textContent = title;

    const authorEl = document.createElement('p');
    authorEl.className = 'book-sub';
    authorEl.setAttribute('data-testid', 'bookItemAuthor');
    authorEl.textContent = `Penulis: ${author}`;

    const yearEl = document.createElement('p');
    yearEl.className = 'book-sub';
    yearEl.setAttribute('data-testid', 'bookItemYear');
    yearEl.textContent = `Tahun: ${year}`;

    meta.appendChild(titleEl);
    meta.appendChild(authorEl);
    meta.appendChild(yearEl);

    const actions = document.createElement('div');
    actions.className = 'book-actions';

    const moveBtn = document.createElement('button');
    moveBtn.className = 'btn small primary';
    moveBtn.setAttribute('data-testid', 'bookItemIsCompleteButton');
    moveBtn.textContent = isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';
    moveBtn.addEventListener('click', () => toggleStatus(id));

    const delBtn = document.createElement('button');
    delBtn.className = 'btn small danger';
    delBtn.setAttribute('data-testid', 'bookItemDeleteButton');
    delBtn.textContent = 'Hapus buku';
    delBtn.addEventListener('click', () => {
      if (confirm('Hapus buku ini?')) removeBook(id);
    });

    actions.appendChild(moveBtn);
    actions.appendChild(delBtn);

    container.appendChild(meta);
    container.appendChild(actions);
    return container;
  }

  function render(){
    els.incompleteList.innerHTML = '';
    els.completeList.innerHTML = '';

    books.forEach(b => {
      const item = createItem(b);
      if (b.isComplete) els.completeList.appendChild(item);
      else els.incompleteList.appendChild(item);
    });
  }

  function handleSubmit(e){
    e.preventDefault();
    const title = els.title.value.trim();
    const author = els.author.value.trim();
    const year = parseInt(els.year.value, 10);
    const isComplete = !!els.isComplete.checked;

    if(!title || !author || Number.isNaN(year)) return;

    addBook({ title, author, year, isComplete });
    e.target.reset();
    els.title.focus();
  }

  function init(){
    load();
    render();
    els.form.addEventListener('submit', handleSubmit);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
