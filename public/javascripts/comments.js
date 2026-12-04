(() => {
  const form = document.getElementById('comment-form');
  if (!form) return;

  const nameInput = document.getElementById('name');
  const messageInput = document.getElementById('message');
  const submitBtn = document.getElementById('submit-btn');
  const formStatus = document.getElementById('form-status');
  const charCount = document.getElementById('message-count');
  const errorEls = {
    name: document.getElementById('name-error'),
    message: document.getElementById('message-error'),
  };
  const inputs = { name: nameInput, message: messageInput };

  const list = document.getElementById('comment-list');
  const listStatus = document.getElementById('list-status');
  const retryBtn = document.getElementById('retry-btn');
  const pagination = document.getElementById('pagination');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const pageInfo = document.getElementById('page-info');

  let currentPage = 1;
  let totalPages = 1;
  let submitting = false;

  // ---------- helpers ----------

  // Wraps fetch so every failure becomes an Error with a friendly message.
  async function api(url, options) {
    let res;
    try {
      res = await fetch(url, options);
    } catch {
      throw new Error("We can't reach the server right now. Please check your connection and try again.");
    }

    let data = null;
    try { data = await res.json(); } catch { /* not JSON */ }

    if (!res.ok || data === null) {
      const err = new Error((data && data.error) || 'Something went wrong. Please try again.');
      err.fields = data && data.fields;
      throw err;
    }
    return data;
  }

  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  function timeAgo(iso) {
    const seconds = Math.round((new Date(iso) - Date.now()) / 1000);
    if (seconds > -60) return 'just now'; // also covers small clock differences
    const units = [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]];
    for (const [unit, secs] of units) {
      if (Math.abs(seconds) >= secs) return rtf.format(Math.round(seconds / secs), unit);
    }
    return 'just now';
  }

  function updateCount() {
    charCount.textContent = `${messageInput.value.length} / ${messageInput.maxLength}`;
  }

  function setStatus(text, type) {
    formStatus.textContent = text;
    formStatus.className = 'form-status' + (type ? ` ${type}` : '');
  }

  function clearErrors() {
    Object.keys(errorEls).forEach((key) => {
      errorEls[key].textContent = '';
      inputs[key].removeAttribute('aria-invalid');
    });
    setStatus('');
  }

  function showFieldErrors(fields) {
    let first = null;
    Object.keys(fields).forEach((key) => {
      if (!errorEls[key]) return;
      errorEls[key].textContent = fields[key];
      inputs[key].setAttribute('aria-invalid', 'true');
      if (!first) first = inputs[key];
    });
    if (first) first.focus();
  }

  // ---------- rendering (textContent only, never innerHTML) ----------

  function renderComments(comments) {
    list.replaceChildren(
      ...comments.map((c) => {
        const li = document.createElement('li');
        const card = document.createElement('article');
        card.className = 'comment-card';

        const header = document.createElement('header');
        const name = document.createElement('h3');
        name.className = 'comment-name';
        name.textContent = c.name;

        const time = document.createElement('time');
        time.dateTime = c.created_at;
        time.textContent = timeAgo(c.created_at);
        time.title = new Date(c.created_at).toLocaleString();

        const body = document.createElement('p');
        body.className = 'comment-body';
        body.textContent = c.message;

        header.append(name, time);
        card.append(header, body);
        li.append(card);
        return li;
      })
    );
  }

  function updatePagination() {
    pagination.hidden = totalPages <= 1;
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
    prevBtn.disabled = currentPage <= 1;
    nextBtn.disabled = currentPage >= totalPages;
  }

  async function loadComments(page = 1) {
    listStatus.textContent = 'Loading comments…';
    retryBtn.hidden = true;
    try {
      const data = await api(`/api/comments?page=${page}`);
      currentPage = data.page;
      totalPages = data.totalPages;
      renderComments(data.comments);
      listStatus.textContent = data.total === 0 ? 'No comments yet. Be the first to leave one!' : '';
      updatePagination();
    } catch (err) {
      list.replaceChildren();
      pagination.hidden = true;
      listStatus.textContent = err.message;
      retryBtn.hidden = false;
    }
  }

  // ---------- events ----------

  messageInput.addEventListener('input', updateCount);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submitting) return; // ignore rapid double-clicks
    submitting = true;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Posting…';
    clearErrors();

    try {
      await api('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: nameInput.value, message: messageInput.value }),
      });
      form.reset();
      updateCount();
      setStatus('Thanks! Your comment was posted.', 'success');
      await loadComments(1); // newest first, so page 1 shows it
    } catch (err) {
      if (err.fields) showFieldErrors(err.fields);
      setStatus(err.message, 'error');
    } finally {
      submitting = false;
      submitBtn.disabled = false;
      submitBtn.textContent = 'Post comment';
    }
  });

  prevBtn.addEventListener('click', () => loadComments(currentPage - 1));
  nextBtn.addEventListener('click', () => loadComments(currentPage + 1));
  retryBtn.addEventListener('click', () => loadComments(currentPage));

  updateCount();
  loadComments(1);
})();