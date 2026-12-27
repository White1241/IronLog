/* Single source of truth for the current IronLog application version. */
(function(){
  'use strict';
  const version = '5.8.6';
  window.IRONLOG_VERSION = version;
  const node = document.getElementById('appBuildVersion');
  if (node) node.textContent = version;
})();
