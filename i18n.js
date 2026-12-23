function t(key, vars) {
  const table = window.LOCALES[S.lang] || window.LOCALES.zh;
  const s = table[key] ?? window.LOCALES.zh[key] ?? key;
  return vars ? s.replace(/\{(\w+)\}/g, (_, k) => vars[k]) : s;
}
