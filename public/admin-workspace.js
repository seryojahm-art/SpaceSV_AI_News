(() => {
  'use strict';
  const ids = ['newsTitle','newsBody','titleRu','bodyRu','titleEn','bodyEn','titleHy','bodyHy'];
  const $ = id => document.getElementById(id);
  const form = $('newsForm');
  const admin = $('adminPanel');
  if (!form || !admin) return;
  const storageKey = 'spacesv-ai-news-author-draft-v1';
  let timer = 0;
  let toolsPanel;

  const fields = () => Object.fromEntries(ids.map(id => [id, $(id)?.value || '']));
  const hasContent = data => Object.values(data).some(value => value.trim());
  const updatePreview = () => {
    if (!toolsPanel) return;
    const title = $('titleRu')?.value.trim() || $('newsTitle')?.value.trim() || 'Заголовок публикации';
    const body = $('bodyRu')?.value.trim() || $('newsBody')?.value.trim() || 'Текст новости появится здесь…';
    toolsPanel.querySelector('[data-preview-title]').textContent = title;
    toolsPanel.querySelector('[data-preview-body]').textContent = body;
    toolsPanel.querySelector('[data-preview-en]').textContent = $('titleEn')?.value.trim() || 'English version: not added yet';
    toolsPanel.querySelector('[data-preview-hy]').textContent = $('titleHy')?.value.trim() || 'Հայերեն տարբերակը դեռ լրացված չէ';
    for (const id of ids) {
      const input = $(id);
      if (!input) continue;
      const counter = toolsPanel.querySelector('[data-count="' + id + '"]');
      if (counter) counter.textContent = input.value.length + ' / ' + (input.maxLength > 0 ? input.maxLength : '∞');
    }
  };
  const saveDraft = (silent = false) => {
    try {
      const data = fields();
      if (!hasContent(data)) {
        localStorage.removeItem(storageKey);
        if (!silent) setStatus('Черновик очищен: пока нет текста для сохранения.');
        return;
      }
      localStorage.setItem(storageKey, JSON.stringify({version:1,updatedAt:new Date().toISOString(),fields:data}));
      setStatus('Черновик автоматически сохранён на этом устройстве · ' + new Date().toLocaleTimeString());
    } catch {
      setStatus('Не удалось сохранить черновик в браузере. Можно скачать его файлом.', true);
    }
  };
  const setStatus = (text, error = false) => {
    const node = toolsPanel?.querySelector('[data-draft-status]');
    if (node) { node.textContent = text; node.classList.toggle('is-error', error); }
  };
  const scheduleSave = () => {
    updatePreview();
    clearTimeout(timer);
    timer = setTimeout(() => saveDraft(true), 450);
  };
  const restoreDraft = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (!saved?.fields || !hasContent(saved.fields)) return;
      const current = fields();
      if (hasContent(current)) return;
      if (!confirm('Найден сохранённый черновик от ' + new Date(saved.updatedAt).toLocaleString() + '. Восстановить его?')) return;
      for (const id of ids) if ($(id) && typeof saved.fields[id] === 'string') $(id).value = saved.fields[id];
      updatePreview();
      setStatus('Черновик восстановлен.');
    } catch { setStatus('Сохранённый черновик не удалось прочитать.', true); }
  };
  const downloadDraft = () => {
    const payload = {project:'SpaceSV AI News',exportedAt:new Date().toISOString(),fields:fields()};
    const blob = new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = 'spacesv-news-draft.json';
    document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
    setStatus('Черновик скачан в формате JSON.');
  };

  toolsPanel = document.createElement('section');
  toolsPanel.className = 'panel-card author-draft-tools';
  toolsPanel.innerHTML = `
    <div class="author-draft-head">
      <div><div class="eyebrow">WRITING TOOLS</div><h2>Помощник редактора</h2><p class="muted">Автосохранение, счётчики символов и предварительный просмотр трёх языков.</p></div>
      <div class="author-draft-actions"><button type="button" class="secondary-button" data-save-draft>Сохранить сейчас</button><button type="button" class="secondary-button" data-export-draft>Скачать черновик</button></div>
    </div>
    <div class="author-draft-counts">${ids.map(id => '<div><span>' + id.replace(/([A-Z])/g,' $1') + '</span><b data-count="' + id + '">0</b></div>').join('')}</div>
    <div class="author-preview-card"><span class="eyebrow">ПРЕДПРОСМОТР · RU</span><h3 data-preview-title>Заголовок публикации</h3><p data-preview-body>Текст новости появится здесь…</p><div class="author-preview-translations"><span data-preview-en>English version: not added yet</span><span data-preview-hy>Հայերեն տարբերակը դեռ լրացված չէ</span></div></div>
    <p class="author-draft-status" data-draft-status aria-live="polite">Черновик сохраняется только в этом браузере.</p>
  `;
  const manage = admin.querySelector('.manage-news-card');
  if (manage) admin.insertBefore(toolsPanel, manage);
  toolsPanel.querySelector('[data-save-draft]').addEventListener('click', () => saveDraft(false));
  toolsPanel.querySelector('[data-export-draft]').addEventListener('click', downloadDraft);
  for (const id of ids) $(id)?.addEventListener('input', scheduleSave);
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's' && !admin.classList.contains('hidden')) {
      event.preventDefault(); saveDraft(false);
    }
  });
  updatePreview();
  restoreDraft();
  admin.addEventListener('transitionend', updatePreview);
})();
