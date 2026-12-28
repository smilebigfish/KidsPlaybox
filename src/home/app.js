import { CATEGORY_LIST, CONTENT_ITEMS } from '../data/index.js';

const DEFAULT_CATEGORY = CATEGORY_LIST[0];

const getCategoryDef = (categoryId) => CATEGORY_LIST.find((c) => c.id === categoryId) || DEFAULT_CATEGORY;

const buildInitialState = () => {
  const params = new URLSearchParams(window.location.search);
  const rawCategory = params.get('category');
  const categoryId = CATEGORY_LIST.some((c) => c.id === rawCategory) ? rawCategory : DEFAULT_CATEGORY.id;
  const keyword = params.get('q') || '';
  const filters = {};
  const toggles = {};

  CATEGORY_LIST.forEach((cat) => {
    filters[cat.id] = {};
    toggles[cat.id] = {};
    (cat.filters || []).forEach((f) => {
      const rawVal = params.get(f.query);
      filters[cat.id][f.key] = f.options.some((opt) => opt.id === rawVal) ? rawVal : 'all';
    });
    (cat.toggles || []).forEach((t) => {
      toggles[cat.id][t.key] = params.get(t.query) === '1';
    });
  });

  return { categoryId, keyword, filters, toggles };
};

const filterState = buildInitialState();

const syncUrlQuery = () => {
  const params = new URLSearchParams();
  const cat = getCategoryDef(filterState.categoryId);

  if (cat.id !== DEFAULT_CATEGORY.id) params.set('category', cat.id);
  if (filterState.keyword.trim()) params.set('q', filterState.keyword);

  (cat.filters || []).forEach((f) => {
    const val = filterState.filters[cat.id][f.key];
    if (val && val !== 'all') params.set(f.query, val);
  });
  (cat.toggles || []).forEach((t) => {
    if (filterState.toggles[cat.id][t.key]) params.set(t.query, '1');
  });

  const qs = params.toString();
  const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  window.history.replaceState(null, '', nextUrl);
};

const getItemTagList = (item, cat) => {
  if (cat.tagFilterKey) {
    const filterDef = (cat.filters || []).find((f) => f.key === cat.tagFilterKey);
    const label = filterDef?.options.find((opt) => opt.id === item[cat.tagFilterKey])?.label;
    return label ? [label] : [];
  }
  const activeToggleLabels = (cat.toggles || [])
    .filter((t) => item[t.key] === true)
    .map((t) => t.label.replace(/^只看/, ''));
  return activeToggleLabels;
};

const createContentItem = (item, cat) => {
  const listItem = document.createElement('li');

  const link = document.createElement('a');
  link.href = item.href;
  link.setAttribute('aria-label', `${item.title}：${item.description}`);
  link.className = 'content-link';
  link.addEventListener('click', () => {
    try {
      sessionStorage.setItem('kpb:lastHomeUrl', window.location.href);
    } catch {
      // Ignore storage errors in private mode
    }
  });

  const thumb = document.createElement('img');
  const thumbSrc = `assets/thumbs/${item.id}.jpg`;
  thumb.alt = '';
  thumb.loading = 'lazy';
  thumb.className = 'content-thumb';
  thumb.addEventListener('error', () => {
    if (thumb.dataset.retried) return;
    thumb.dataset.retried = '1';
    thumb.src = `${thumbSrc}?r=1`;
  });
  thumb.src = thumbSrc;

  const textBox = document.createElement('div');
  textBox.className = 'content-text';

  const title = document.createElement('h3');
  title.textContent = item.title;

  const description = document.createElement('p');
  description.textContent = item.description;

  const metaBox = document.createElement('div');
  metaBox.className = 'content-meta';

  getItemTagList(item, cat).forEach((tagText) => {
    const tagLabel = document.createElement('span');
    tagLabel.className = 'content-tag';
    tagLabel.textContent = tagText;
    metaBox.append(tagLabel);
  });

  const ageLabel = document.createElement('span');
  ageLabel.className = 'content-age';
  ageLabel.textContent = item.ageRange;

  textBox.append(title, description);
  metaBox.append(ageLabel);
  link.append(thumb, textBox, metaBox);
  listItem.append(link);
  return listItem;
};

const isItemMatched = (item, cat) => {
  if (item.category !== cat.id) return false;

  const keyword = filterState.keyword.trim().toLowerCase();
  if (keyword && !`${item.title} ${item.description}`.toLowerCase().includes(keyword)) {
    return false;
  }

  for (const f of cat.filters || []) {
    const selected = filterState.filters[cat.id][f.key];
    if (selected !== 'all' && item[f.key] !== selected) return false;
  }
  for (const t of cat.toggles || []) {
    if (filterState.toggles[cat.id][t.key] && item[t.key] !== true) return false;
  }
  return true;
};

const renderContentList = () => {
  const cat = getCategoryDef(filterState.categoryId);
  const listElement = document.getElementById('game-list');
  const emptyElement = document.getElementById('empty-message');
  const countElement = document.getElementById('result-count');
  const matchedItems = CONTENT_ITEMS.filter((item) => isItemMatched(item, cat));

  listElement.replaceChildren(...matchedItems.map((item) => createContentItem(item, cat)));
  emptyElement.classList.toggle('hidden', matchedItems.length > 0);
  countElement.textContent = `共 ${matchedItems.length} ${cat.unit}`;
};

const createButtonList = (optionList, activeId, baseClass, onClick, getCount) => optionList.map((option) => {
  const button = document.createElement('button');
  const isActive = option.id === activeId;
  button.type = 'button';
  button.dataset.optionId = option.id;
  button.className = isActive ? `${baseClass} is-active` : baseClass;
  button.setAttribute('aria-pressed', String(isActive));
  const count = getCount ? getCount(option) : null;
  button.textContent = count === null ? option.label : `${option.label} ${count}`;
  if (option.hint) button.title = option.hint;
  button.addEventListener('click', () => onClick(option.id));
  return button;
});

const countItems = (categoryId, itemKey, optionId) => CONTENT_ITEMS.filter(
  (item) => item.category === categoryId && (optionId === 'all' || item[itemKey] === optionId),
).length;

const updateButtonGroupActive = (container, activeId, baseClass) => {
  container.querySelectorAll('button').forEach((button) => {
    const isActive = button.dataset.optionId === activeId;
    button.className = isActive ? `${baseClass} is-active` : baseClass;
    button.setAttribute('aria-pressed', String(isActive));
  });
};

const renderCategoryTabs = () => {
  const container = document.getElementById('category-tabs');
  const buttons = createButtonList(
    CATEGORY_LIST,
    filterState.categoryId,
    'category-btn',
    (categoryId) => {
      if (filterState.categoryId === categoryId) return;
      filterState.categoryId = categoryId;
      syncUrlQuery();
      updateButtonGroupActive(container, categoryId, 'category-btn');
      renderDynamicFilters();
      renderContentList();
    },
    (cat) => CONTENT_ITEMS.filter((item) => item.category === cat.id).length,
  );
  container.replaceChildren(...buttons);
};

const renderDynamicFilters = () => {
  const container = document.getElementById('dynamic-filters');
  const cat = getCategoryDef(filterState.categoryId);
  const rows = [];
  const pills = (cat.filters || []).filter((f) => f.style === 'pill');
  const underlines = (cat.filters || []).filter((f) => f.style === 'underline');
  const toggles = cat.toggles || [];

  pills.forEach((f) => {
    const row = document.createElement('div');
    row.className = 'pill-row';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', f.ariaLabel);
    const getCount = f.showCount ? (opt) => countItems(cat.id, f.key, opt.id) : null;
    row.replaceChildren(
      ...createButtonList(f.options, filterState.filters[cat.id][f.key], 'pill-btn', (optId) => {
        filterState.filters[cat.id][f.key] = optId;
        syncUrlQuery();
        updateButtonGroupActive(row, optId, 'pill-btn');
        renderContentList();
      }, getCount),
    );
    rows.push(row);
  });

  if (underlines.length || toggles.length) {
    const subRow = document.createElement('div');
    subRow.className = 'sub-row';

    underlines.forEach((f) => {
      const group = document.createElement('div');
      group.className = 'underline-row';
      group.setAttribute('role', 'group');
      group.setAttribute('aria-label', f.ariaLabel);
      group.replaceChildren(
        ...createButtonList(f.options, filterState.filters[cat.id][f.key], 'underline-btn', (optId) => {
          filterState.filters[cat.id][f.key] = optId;
          syncUrlQuery();
          updateButtonGroupActive(group, optId, 'underline-btn');
          renderContentList();
        }),
      );
      subRow.append(group);
    });

    toggles.forEach((t) => {
      const label = document.createElement('label');
      label.className = 'printable-label';
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = filterState.toggles[cat.id][t.key];
      checkbox.addEventListener('change', (event) => {
        filterState.toggles[cat.id][t.key] = event.target.checked;
        syncUrlQuery();
        renderContentList();
      });
      label.append(checkbox, document.createTextNode(` ${t.label}`));
      subRow.append(label);
    });

    rows.push(subRow);
  }

  container.replaceChildren(...rows);
};

const init = () => {
  const searchInput = document.getElementById('search-input');
  searchInput.value = filterState.keyword;
  searchInput.addEventListener('input', (event) => {
    filterState.keyword = event.target.value;
    syncUrlQuery();
    renderContentList();
  });

  renderCategoryTabs();
  renderDynamicFilters();
  renderContentList();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
