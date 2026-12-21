'use strict';

(() => {
  const dialog = document.querySelector('#research-sources');
  const title = document.querySelector('#research-source-title');
  const controls = document.querySelector('#research-catalog-controls');
  const input = document.querySelector('#research-search');
  const count = document.querySelector('#research-count');
  const results = document.querySelector('#research-results');
  const { claims, documents, people: names, nextLeads } = JSON.parse(document.querySelector('#research-data').textContent);
  const people = new Map(Object.entries(names));

  function text(tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    return node;
  }

  function section(title, value) {
    const wrapper = document.createElement('div');
    if (value) wrapper.append(text('h4', title), text('p', value));
    return wrapper;
  }

  function link(url) {
    const address = new URL(url);
    if (!['https:', 'http:'].includes(address.protocol)) return text('span', url);
    const anchor = text('a', 'Открыть в архиве ↗');
    anchor.href = address.href;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    return anchor;
  }

  function documentCard(id, record) {
    const card = document.createElement('article');
    card.className = 'research-document';
    card.append(
      text('h3', record.title || id),
      text('p', [id, record.kind, record.status].filter(Boolean).join(' · ')),
      section('Архив и шифр', [record.archive, record.reference].filter(Boolean).join(' · ')),
      section('Дата и место в источнике', [record.date, record.place].filter(Boolean).join(' · ')),
      section('Имена в документе', record.names),
      section('Что зафиксировано в исследовании', record.excerpt),
      section('Оговорки', record.caveat),
      section('Условия доступа', record.access)
    );
    if (record.urls.length) {
      const links = document.createElement('ul');
      for (const url of record.urls) {
        const item = document.createElement('li');
        item.append(link(url));
        links.append(item);
      }
      card.append(links);
    } else {
      card.append(text('p', 'Копии или прямой ссылки в реестре нет. Выше приведены доступные сведения об источнике.'));
    }
    return card;
  }

  function appendDocuments(ids, heading) {
    if (!ids.length) return;
    results.append(text('h3', heading));
    for (const id of ids) {
      const entries = documents[id];
      if (entries) results.append(...entries.map(record => documentCard(id, record)));
      else results.append(text('p', `${id} · карточка источника отсутствует в переданном реестре.`));
    }
  }

  function showClaim(id, fallback) {
    const claim = claims[id];
    controls.hidden = true;
    title.textContent = 'Документы и основания записи';
    results.replaceChildren();
    const back = text('button', 'К источникам и зацепкам');
    back.type = 'button';
    back.className = 'quiet';
    back.addEventListener('click', openCatalog);
    results.append(back);
    if (claim) {
      results.append(
        text('h3', claim.title),
        text('p', [id, claim.status, claim.confidence].filter(Boolean).join(' · ')),
        section('Персоны', claim.people.map(personId => people.get(personId) || personId).join(' · ')),
        section('Основание', claim.basis),
        section('Что проверить дальше', claim.next)
      );
      appendDocuments(claim.documents, 'Источники записи');
      appendDocuments(claim.contrary, 'Источники, которые ставят вывод под сомнение');
      if (!claim.documents.length && !claim.contrary.length) results.append(text('p', 'Для этой записи самостоятельный источник в реестре не указан.'));
    } else if (fallback) {
      results.append(text('p', fallback.source));
      if (fallback.url) results.append(link(fallback.url));
      else results.append(text('p', 'Прямая ссылка на документ не указана.'));
    }
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    back.focus();
  }

  const entries = [
    ...Object.entries(documents).flatMap(([id, records]) => records.map(record => ({
      label: record.title, id, record,
      search: [id, record.title, record.reference, record.names, record.excerpt, ...record.people.map(key => people.get(key))].join(' ').toLocaleLowerCase('ru')
    }))),
    ...Object.entries(claims).map(([id, claim]) => ({
      label: claim.title, id,
      search: [id, claim.title, claim.next, ...claim.people.map(key => people.get(key))].join(' ').toLocaleLowerCase('ru')
    }))
  ];

  function renderCatalog() {
    const terms = input.value.toLocaleLowerCase('ru').trim().split(/\s+/).filter(Boolean);
    const matches = entries.filter(entry => terms.every(term => entry.search.includes(term)));
    count.textContent = matches.length > 60 ? `Найдено: ${matches.length}. Показаны первые 60, уточните поиск.` : `Найдено: ${matches.length}.`;
    results.replaceChildren();
    if (!terms.length) {
      const notes = document.createElement('details');
      notes.append(text('summary', 'План дальнейшего поиска'), text('div', nextLeads));
      notes.className = 'research-notes';
      results.append(notes);
    }
    for (const entry of matches.slice(0, 60)) {
      const row = document.createElement('details');
      row.append(text('summary', `${entry.id} · ${entry.label}`));
      row.addEventListener('toggle', () => {
        if (!row.open || row.childElementCount > 1) return;
        if (entry.record) row.append(documentCard(entry.id, entry.record));
        else {
          const button = text('button', 'Просмотреть документы');
          button.type = 'button';
          button.className = 'quiet';
          button.addEventListener('click', () => showClaim(entry.id));
          row.append(button);
        }
      });
      results.append(row);
    }
  }

  function openCatalog() {
    title.textContent = 'Источники и зацепки';
    controls.hidden = false;
    renderCatalog();
    if (!dialog.open) dialog.showModal();
    input.focus();
  }

  document.querySelector('#open-research-sources').addEventListener('click', openCatalog);
  document.addEventListener('family-source', event => showClaim(event.detail.id, event.detail));
  input.addEventListener('input', renderCatalog);
})();
