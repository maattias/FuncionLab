// Gráfico interactivo: arrastrar para moverse, rueda para acercar, doble clic para centrar.
const COLORES = { "Intersección X": "#ffb86b", "Intersección Y": "#6ee7a8", "Punto evaluado": "#ff6b9d" };
const lienzo = document.getElementById("grafico");
let datos = { curva: [], marcas: [] }, vista, progreso = 1, cuadro;

// Encuadra los puntos destacados según el tamaño visible (ventana y zoom del navegador)
let manual = false;
function centrar() {
  manual = false;
  const w = lienzo.clientWidth || 600, h = lienzo.clientHeight || 460;
  const arriba = lienzo.getBoundingClientRect().top + window.scrollY;
  const visible = Math.min(h, Math.max(260, window.innerHeight - arriba));
  const puntos = datos.marcas.length ? datos.marcas : [[-8, -4], [8, 4]];
  const rango = (i) => { const v = puntos.map((p) => p[i]); return [(Math.min(...v) + Math.max(...v)) / 2, Math.max((Math.max(...v) - Math.min(...v)) * 0.7, 4)]; };
  const [cx, mx] = rango(0), [cy, my] = rango(1);
  const u = Math.max((2 * mx) / w, (2 * my) / visible); // unidades por píxel
  vista = { cx, cy: cy - (u * (h - visible)) / 2, x: (u * w) / 2, y: (u * h) / 2 };
}

function pintar() {
  const w = lienzo.clientWidth, h = lienzo.clientHeight, dpr = window.devicePixelRatio || 1, g = lienzo.getContext("2d");
  lienzo.width = w * dpr;
  lienzo.height = h * dpr;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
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
  manual = true;
  vista.cx -= ((e.clientX - ancla[0]) / lienzo.clientWidth) * 2 * vista.x;
  vista.cy += ((e.clientY - ancla[1]) / lienzo.clientHeight) * 2 * vista.y;
  ancla = [e.clientX, e.clientY];
  pintar();
});
function zoom(f) {
  if (vista.x * f < 0.1 || vista.x * f > 20000) return;
  manual = true;
  vista.x *= f; vista.y *= f; pintar();
}
lienzo.addEventListener("wheel", (e) => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.12 : 0.89); }, { passive: false });
lienzo.addEventListener("dblclick", () => { centrar(); pintar(); });
document.getElementById("mas").addEventListener("click", () => zoom(0.8));
document.getElementById("menos").addEventListener("click", () => zoom(1.25));
document.getElementById("centro").addEventListener("click", () => { centrar(); pintar(); });
const ajustar = () => { if (!vista) return; if (!manual) centrar(); pintar(); };
new ResizeObserver(ajustar).observe(lienzo);
window.addEventListener("resize", ajustar);
