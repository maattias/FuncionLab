// Gráfico interactivo: arrastrar para moverse, rueda para acercar, doble clic para centrar.
const COLORES = { "Intersección X": "#ffb86b", "Intersección Y": "#6ee7a8", "Punto evaluado": "#ff6b9d" };
const lienzo = document.getElementById("grafico");
let datos = { curva: [], marcas: [] }, vista, progreso = 1, cuadro;

function centrar() {
  const ys = datos.curva.filter((p) => Math.abs(p[0]) <= 10 && p[1] !== null && Math.abs(p[1]) <= 50)
    .map((p) => p[1]).concat(datos.marcas.map((m) => m[1]));
  vista = { cx: 0, cy: 0, x: 10, y: Math.min(50, Math.max(5, ...ys.map(Math.abs))) };
}

function pintar() {
  const w = (lienzo.width = lienzo.clientWidth), h = (lienzo.height = lienzo.clientHeight), g = lienzo.getContext("2d");
  const X = (x) => ((x - vista.cx + vista.x) / (2 * vista.x)) * w;
  const Y = (y) => h / 2 - ((y - vista.cy) / vista.y) * (h / 2);
  const linea = (x1, y1, x2, y2, color) => { g.strokeStyle = color; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  const salto = (r) => { const p = 10 ** Math.floor(Math.log10(r / 4)); return p * [1, 2, 5, 10].find((k) => k * p >= r / 4); };
  g.font = "11px sans-serif";
  g.fillStyle = "#8d98bd";
  const ejeX = Math.min(h - 16, Math.max(2, Y(0))), ejeY = Math.min(w - 30, Math.max(2, X(0)));
  for (let s = salto(vista.x), v = Math.ceil((vista.cx - vista.x) / s) * s; v <= vista.cx + vista.x; v += s) {
    linea(X(v), 0, X(v), h, "#ffffff12"); g.fillText(+v.toFixed(3), X(v) + 3, ejeX + 13);
  }
  for (let s = salto(vista.y), v = Math.ceil((vista.cy - vista.y) / s) * s; v <= vista.cy + vista.y; v += s) {
    linea(0, Y(v), w, Y(v), "#ffffff12"); if (Math.abs(v) > s / 2) g.fillText(+v.toFixed(3), ejeY + 5, Y(v) - 3);
  }
  linea(0, Y(0), w, Y(0), "#ffffff70");
  linea(X(0), 0, X(0), h, "#ffffff70");
  g.lineWidth = 2.5;
  const fin = Math.floor(datos.curva.length * progreso);
  for (let i = 1; i < fin; i++) {
    const [x1, y1] = datos.curva[i - 1], [x2, y2] = datos.curva[i];
    if (y1 !== null && y2 !== null && Math.abs(y2 - y1) < vista.y) linea(X(x1), Y(y1), X(x2), Y(y2), "#7aa7ff");
  }
  datos.marcas.forEach(([x, y, tipo]) => { g.fillStyle = COLORES[tipo]; g.beginPath(); g.arc(X(x), Y(y), 5.5, 0, 7); g.fill(); });
}

function dibujar(curva = [], marcas = []) {
  datos = { curva, marcas };
  centrar();
  document.getElementById("leyenda").innerHTML = [...new Set(marcas.map((m) => m[2]))]
    .map((t) => `<span><i style="background:${COLORES[t]}"></i>${t}</span>`).join("");
  cancelAnimationFrame(cuadro);
  const inicio = performance.now();
  const animar = (t) => { progreso = Math.min(1, (t - inicio) / 900); pintar(); if (progreso < 1) cuadro = requestAnimationFrame(animar); };
  cuadro = requestAnimationFrame(animar);
}

let ancla = null;
lienzo.addEventListener("pointerdown", (e) => { ancla = [e.clientX, e.clientY]; lienzo.setPointerCapture(e.pointerId); });
lienzo.addEventListener("pointerup", () => (ancla = null));
lienzo.addEventListener("pointercancel", () => (ancla = null));
lienzo.addEventListener("pointermove", (e) => {
  if (!ancla) return;
  vista.cx -= ((e.clientX - ancla[0]) / lienzo.clientWidth) * 2 * vista.x;
  vista.cy += ((e.clientY - ancla[1]) / lienzo.clientHeight) * 2 * vista.y;
  ancla = [e.clientX, e.clientY];
  pintar();
});
function zoom(f) {
  if (vista.x * f < 0.5 || vista.x * f > 60) return;
  vista.x *= f; vista.y *= f; pintar();
}
lienzo.addEventListener("wheel", (e) => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.12 : 0.89); }, { passive: false });
lienzo.addEventListener("dblclick", () => { centrar(); pintar(); });
document.getElementById("mas").addEventListener("click", () => zoom(0.8));
document.getElementById("menos").addEventListener("click", () => zoom(1.25));
document.getElementById("centro").addEventListener("click", () => { centrar(); pintar(); });
new ResizeObserver(() => vista && pintar()).observe(lienzo);
