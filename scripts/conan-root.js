/* Prefix injected custom CSS/JS paths with Hexo's configured root (works at / and /blog/). */
hexo.extend.filter.register('after_render:html', function (str) {
  const root = hexo.config.root || '/';
  if (root === '/') return str;
  const prefix = root.endsWith('/') ? root : root + '/';
  return str
    .replace(/(["'])\/css\/conan-theme\.css\1/g, '$1' + prefix + 'css/conan-theme.css$1')
    .replace(/(["'])\/js\/conan-theme\.js\1/g, '$1' + prefix + 'js/conan-theme.js$1');
});
