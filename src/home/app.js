import {
  CATEGORY_LIST,
  STORY_FORMAT_LIST,
  STORY_KIND_LIST,
  THEME_LIST,
  QUADRANT_LIST,
  CONTENT_ITEMS,
} from '../data/index.js';

const DEFAULT_STATE = {
  categoryId: 'game',
  themeId: 'all',
  quadrantId: 'all',
  printableOnly: false,
  formatId: 'all',
  kindId: 'all',
  keyword: '',
};

const QUERY_MAP = {
  categoryId: 'category',
  themeId: 'theme',
  quadrantId: 'quadrant',
  formatId: 'format',
  kindId: 'kind',
  keyword: 'q',
};

const readInitialState = () => {
  const params = new URLSearchParams(window.location.search);
  const state = { ...DEFAULT_STATE };
  for (const [stateKey, paramKey] of Object.entries(QUERY_MAP)) {
    const val = params.get(paramKey);
    if (val) state[stateKey] = val;
  }
  if (!CATEGORY_LIST.some((c) => c.id === state.categoryId)) {
    state.categoryId = DEFAULT_STATE.categoryId;
  }
  state.printableOnly = params.get('printable') === '1';
  return state;
};

const filterState = readInitialState();

const syncUrlQuery = () => {
  const params = new URLSearchParams();
  for (const [stateKey, paramKey] of Object.entries(QUERY_MAP)) {
    const val = filterState[stateKey];
    if (val && val !== DEFAULT_STATE[stateKey]) {
      params.set(paramKey, val);
    }
  }
  if (filterState.printableOnly) params.set('printable', '1');
  const qs = params.toString();
  const nextUrl = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
  window.history.replaceState(null, '', nextUrl);
};

const getItemTagList = (item) => {
  if (item.category === 'story') {
    return [STORY_FORMAT_LIST.find((format) => format.id === item.format)?.label].filter(Boolean);
  }
  return item.printable ? ['可列印'] : [];
};

const createContentItem = (item) => {
  const listItem = document.createElement('li');

  const link = document.createElement('a');
  const currentQuery = window.location.search;
  link.href = currentQuery ? `${item.href}` : item.href;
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
  thumb.src = `assets/thumbs/${item.id}.jpg`;
  thumb.alt = '';
  thumb.loading = 'lazy';
  thumb.className = 'content-thumb';

  const textBox = document.createElement('div');
  textBox.className = 'content-text';

  const title = document.createElement('h3');
  title.textContent = item.title;

  const description = document.createElement('p');
  description.textContent = item.description;

  const metaBox = document.createElement('div');
  metaBox.className = 'content-meta';

  getItemTagList(item).forEach((tagText) => {
    const tagLabel = document.createElement('span');
    tagLabel.className = 'content-tag';
    tagLabel.textContent = tagText;
    metaBox.append(tagLabel);
  });

  const ageLabel = document.createElement('span');
  ageLabel.className = 'content-age';
  ageLabel.textContent = item.ageRange;

  const arrow = document.createElement('span');
  arrow.className = 'content-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '→';

  textBox.append(title, description);
  metaBox.append(ageLabel, arrow);
  link.append(thumb, textBox, metaBox);
  listItem.append(link);
  return listItem;
};

const isItemMatched = (item) => {
  if (item.category !== filterState.categoryId) return false;

  const keyword = filterState.keyword.trim().toLowerCase();
  const isKeywordMatched = !keyword || `${item.title} ${item.description}`.toLowerCase().includes(keyword);
  if (!isKeywordMatched) return false;

  if (item.category === 'story') {
    const isFormatMatched = filterState.formatId === 'all' || item.format === filterState.formatId;
    const isKindMatched = filterState.kindId === 'all' || item.kind === filterState.kindId;
    return isFormatMatched && isKindMatched;
  }

  if (item.category === 'sticker-book') return true;

  const isThemeMatched = filterState.themeId === 'all' || item.theme === filterState.themeId;
  const isQuadrantMatched = filterState.quadrantId === 'all' || item.quadrant === filterState.quadrantId;
  const isPrintableMatched = !filterState.printableOnly || item.printable === true;
  return isThemeMatched && isQuadrantMatched && isPrintableMatched;
};

const renderContentList = () => {
  const listElement = document.getElementById('game-list');
  const emptyElement = document.getElementById('empty-message');
  const countElement = document.getElementById('result-count');
  const matchedItems = CONTENT_ITEMS.filter(isItemMatched);

  listElement.replaceChildren(...matchedItems.map(createContentItem));
  emptyElement.classList.toggle('hidden', matchedItems.length > 0);
  const currentCategory = CATEGORY_LIST.find((category) => category.id === filterState.categoryId);
  countElement.textContent = `共 ${matchedItems.length} ${currentCategory.unit}`;
};

const FILTER_ROW_LIST = [
  { containerId: 'theme-tabs', list: THEME_LIST, stateKey: 'themeId', style: 'pill', categoryId: 'game', itemKey: 'theme' },
  { containerId: 'quadrant-tabs', list: QUADRANT_LIST, stateKey: 'quadrantId', style: 'underline' },
  { containerId: 'format-tabs', list: STORY_FORMAT_LIST, stateKey: 'formatId', style: 'pill', categoryId: 'story', itemKey: 'format' },
  { containerId: 'kind-tabs', list: STORY_KIND_LIST, stateKey: 'kindId', style: 'underline' },
];

const updateTabStyle = () => {
  FILTER_ROW_LIST.forEach((row) => {
    const baseClass = row.style === 'pill' ? 'pill-btn' : 'underline-btn';
    document.querySelectorAll(`#${row.containerId} button`).forEach((button) => {
      const isActive = button.dataset.optionId === filterState[row.stateKey];
      button.className = isActive ? `${baseClass} is-active` : baseClass;
      button.setAttribute('aria-pressed', String(isActive));
    });
  });
  document.querySelectorAll('#category-tabs button').forEach((button) => {
    const isActive = button.dataset.optionId === filterState.categoryId;
    button.className = isActive ? 'category-btn is-active' : 'category-btn';
    button.setAttribute('aria-pressed', String(isActive));
  });
  CATEGORY_LIST.forEach((category) => {
    if (!category.filterGroupId) return;
    document.getElementById(category.filterGroupId)?.classList.toggle('hidden', category.id !== filterState.categoryId);
  });
};

const applyAndRender = () => {
  syncUrlQuery();
  updateTabStyle();
  renderContentList();
};

const createButtonList = (optionList, onClick, getCount) => optionList.map((option) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.optionId = option.id;
  const count = getCount ? getCount(option) : null;
  button.textContent = count === null ? option.label : `${option.label} ${count}`;
  if (option.hint) button.title = option.hint;
  button.addEventListener('click', () => onClick(option.id));
  return button;
});

const countItems = (categoryId, itemKey, optionId) => CONTENT_ITEMS.filter(
  (item) => item.category === categoryId && (optionId === 'all' || item[itemKey] === optionId),
).length;

const renderFilterRows = () => {
  FILTER_ROW_LIST.forEach((row) => {
    const getCount = row.categoryId
      ? (option) => countItems(row.categoryId, row.itemKey, option.id)
      : null;
    const buttons = createButtonList(row.list, (optionId) => {
      filterState[row.stateKey] = optionId;
      applyAndRender();
    }, getCount);
    document.getElementById(row.containerId).replaceChildren(...buttons);
  });
};

const renderCategoryTabs = () => {
  const buttons = createButtonList(
    CATEGORY_LIST,
    (categoryId) => {
      filterState.categoryId = categoryId;
      applyAndRender();
    },
    (category) => CONTENT_ITEMS.filter((item) => item.category === category.id).length,
  );
  document.getElementById('category-tabs').replaceChildren(...buttons);
};

const init = () => {
  renderCategoryTabs();
  renderFilterRows();
  const searchInput = document.getElementById('search-input');
  const printableToggle = document.getElementById('printable-toggle');
  searchInput.value = filterState.keyword;
  printableToggle.checked = filterState.printableOnly;

  updateTabStyle();
  renderContentList();

  searchInput.addEventListener('input', (event) => {
    filterState.keyword = event.target.value;
    syncUrlQuery();
    renderContentList();
  });
  printableToggle.addEventListener('change', (event) => {
    filterState.printableOnly = event.target.checked;
    syncUrlQuery();
    renderContentList();
  });
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
