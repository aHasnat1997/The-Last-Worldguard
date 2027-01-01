// Runs before the page is painted, so that nothing jumps: the 3D version of a
// page is much longer than the plain one. People who asked for less motion,
// and devices without WebGL 2, get the plain one with still pictures.
(function () {
  var wantsLess = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var savesData = navigator.connection && navigator.connection.saveData;
  if (wantsLess || savesData) return;
  var canvas = document.createElement("canvas");
  if (!canvas.getContext("webgl2")) return;
  document.documentElement.classList.add("cinema");
})();
