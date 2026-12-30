/* 帶命名空間與無痕模式防護的 localStorage 工具（向下相容舊 key） */
(() => {
  const createScopedStorage = (scope = 'global') => {
    const prefix = `kpb:${scope}:`;
    return {
      get(key, legacyKey = null) {
        try {
          const val = window.localStorage.getItem(prefix + key);
          if (val !== null) return val;
          if (legacyKey) return window.localStorage.getItem(legacyKey);
          return null;
        } catch {
          return null;
        }
      },
      set(key, value) {
        try {
          window.localStorage.setItem(prefix + key, String(value));
          return true;
        } catch {
          return false;
        }
      },
      remove(key, legacyKey = null) {
        try {
          window.localStorage.removeItem(prefix + key);
          if (legacyKey) window.localStorage.removeItem(legacyKey);
        } catch {
          // Ignore storage errors
        }
      },
    };
  };

  window.KPBStorage = createScopedStorage;
})();
