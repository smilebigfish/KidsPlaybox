import { CATEGORY_LIST, CONTENT_ITEMS } from '../data/index.js';

const DEFAULT_CATEGORY = CATEGORY_LIST[0];
const FAVORITES_TAB = { id: 'favorites', label: '最愛' };
const VALID_IDS = new Set(CONTENT_ITEMS.map((item) => item.id));
const favoriteStore = window.KPBStorage?.('home');

const getCategoryDef = (categoryId) => CATEGORY_LIST.find((c) => c.id === categoryId) || DEFAULT_CATEGORY;

const parseFavoriteIds = (raw) => {
  try {
    const list = JSON.parse(raw || '[]');
    if (!Array.isArray(list)) return [];
    return [...new Set(list.filter((id) => VALID_IDS.has(id)))];
  } catch {
    return [];
  }
};

let favoriteIds = parseFavoriteIds(favoriteStore?.get('favorites'));

const saveFavoriteIds = () => {
  favoriteStore?.set('favorites', JSON.stringify(favoriteIds));
};

const isFavorite = (itemId) => favoriteIds.includes(itemId);

const toggleFavorite = (itemId) => {
  favoriteIds = isFavorite(itemId)
    ? favoriteIds.filter((id) => id !== itemId)
    : [itemId, ...favoriteIds];
  saveFavoriteIds();
};

const buildInitialState = () => {
  const params = new URLSearchParams(window.location.search);
  const rawCategory = params.get('category');
  const categoryId = CATEGORY_LIST.some((c) => c.id === rawCategory) ? rawCategory : DEFAULT_CATEGORY.id;
  const keyword = params.get('q') || '';
  const favoritesOnly = params.get('fav') === '1';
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

  return { categoryId, keyword, favoritesOnly, filters, toggles };
};

const filterState = buildInitialState();

const syncUrlQuery = () => {
  const params = new URLSearchParams();
  const cat = getCategoryDef(filterState.categoryId);

  if (filterState.favoritesOnly) {
    params.set('fav', '1');
  } else {
    if (cat.id !== DEFAULT_CATEGORY.id) params.set('category', cat.id);
    (cat.filters || []).forEach((f) => {
      const val = filterState.filters[cat.id][f.key];
      if (val && val !== 'all') params.set(f.query, val);
    });
    (cat.toggles || []).forEach((t) => {
      if (filterState.toggles[cat.id][t.key]) params.set(t.query, '1');
    });
  }
  if (filterState.keyword.trim()) params.set('q', filterState.keyword);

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

const createFavoriteButton = (item) => {
  const button = document.createElement('button');
  const favored = isFavorite(item.id);
  button.type = 'button';
  button.className = favored ? 'fav-btn is-active' : 'fav-btn';
  button.setAttribute('aria-pressed', String(favored));
  button.setAttribute('aria-label', favored ? `取消最愛：${item.title}` : `加入最愛：${item.title}`);
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6 14.5 9l6 .5-4.6 3.9 1.4 5.8L12 16.8 6.7 19.2l1.4-5.8L3.5 9.5l6-.5L12 3.6z"/></svg>';
  button.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    toggleFavorite(item.id);
    if (filterState.favoritesOnly) {
      renderCategoryTabs();
      renderContentList();
      return;
    }
    const nowFavored = isFavorite(item.id);
    button.className = nowFavored ? 'fav-btn is-active' : 'fav-btn';
    button.setAttribute('aria-pressed', String(nowFavored));
    button.setAttribute('aria-label', nowFavored ? `取消最愛：${item.title}` : `加入最愛：${item.title}`);
    renderCategoryTabs();
  });
  return button;
};

const createContentItem = (item) => {
  const cat = getCategoryDef(item.category);
  const listItem = document.createElement('li');
  const card = document.createElement('div');
  card.className = 'content-card';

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
  card.append(link, createFavoriteButton(item));
  listItem.append(card);
  return listItem;
};

const isItemMatched = (item) => {
  const keyword = filterState.keyword.trim().toLowerCase();
  if (keyword && !`${item.title} ${item.description}`.toLowerCase().includes(keyword)) {
    return false;
  }

  if (filterState.favoritesOnly) return isFavorite(item.id);

  const cat = getCategoryDef(filterState.categoryId);
  if (item.category !== cat.id) return false;

  for (const f of cat.filters || []) {
    const selected = filterState.filters[cat.id][f.key];
    if (selected !== 'all' && item[f.key] !== selected) return false;
  }
  for (const t of cat.toggles || []) {
    if (filterState.toggles[cat.id][t.key] && item[t.key] !== true) return false;
  }
  return true;
};

const getMatchedItems = () => {
  const matchedItems = CONTENT_ITEMS.filter((item) => isItemMatched(item));
  if (!filterState.favoritesOnly) return matchedItems;
  return favoriteIds
    .map((id) => matchedItems.find((item) => item.id === id))
    .filter(Boolean);
};

const renderContentList = () => {
  const cat = getCategoryDef(filterState.categoryId);
  const listElement = document.getElementById('game-list');
  const emptyElement = document.getElementById('empty-message');
  const countElement = document.getElementById('result-count');
  const matchedItems = getMatchedItems();
  const keyword = filterState.keyword.trim();

  listElement.replaceChildren(...matchedItems.map((item) => createContentItem(item)));
  emptyElement.classList.toggle('hidden', matchedItems.length > 0);
  if (filterState.favoritesOnly && favoriteIds.length === 0 && !keyword) {
    emptyElement.textContent = '還沒有最愛。點封面星星就能加入。';
    countElement.textContent = '共 0 個最愛';
  } else if (filterState.favoritesOnly) {
    emptyElement.textContent = '找不到符合的內容，換個關鍵字或篩選條件試試。';
    countElement.textContent = `共 ${matchedItems.length} 個最愛`;
  } else {
    emptyElement.textContent = '找不到符合的內容，換個關鍵字或篩選條件試試。';
    countElement.textContent = `共 ${matchedItems.length} ${cat.unit}`;
  }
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
  const activeId = filterState.favoritesOnly ? FAVORITES_TAB.id : filterState.categoryId;
  const tabs = [
    ...CATEGORY_LIST,
    FAVORITES_TAB,
  ];
  const buttons = createButtonList(
    tabs,
    activeId,
    'category-btn',
    (tabId) => {
      if (tabId === FAVORITES_TAB.id) {
        if (filterState.favoritesOnly) return;
        filterState.favoritesOnly = true;
      } else {
        if (!filterState.favoritesOnly && filterState.categoryId === tabId) return;
        filterState.favoritesOnly = false;
        filterState.categoryId = tabId;
      }
      syncUrlQuery();
      updateButtonGroupActive(container, tabId, 'category-btn');
      renderDynamicFilters();
      renderContentList();
    },
    (tab) => (tab.id === FAVORITES_TAB.id
      ? favoriteIds.length
      : CONTENT_ITEMS.filter((item) => item.category === tab.id).length),
  );
  container.replaceChildren(...buttons);
};

const renderDynamicFilters = () => {
  const container = document.getElementById('dynamic-filters');
  if (filterState.favoritesOnly) {
    container.replaceChildren();
    return;
  }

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
