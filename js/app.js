// Carga Python (Pyodide) y conecta la interfaz con py/analisis.py
const $ = (id) => document.getElementById(id);
let analizar;

async function iniciar() {
  try {
    const py = await loadPyodide();
    await py.loadPackage("sympy");
    py.runPython(CODIGO_PY);
    analizar = py.globals.get("analizar");
    $("analizar").disabled = false;
    $("analizar").textContent = "Analizar y graficar";
  } catch (e) {
    $("salida").textContent = "No se pudo iniciar. Revisa tu conexión a internet y recarga la página.\n" + e.message;
  }
}

// Compacta o amplía las tarjetas, animando la altura del formulario
function ampliar(activo) {
  const tarjeta = document.querySelector("main > section");
  const antes = tarjeta.offsetHeight;
  document.querySelector("main").classList.toggle("amplio", activo);
  requestAnimationFrame(() => tarjeta.animate([{ height: `${antes}px` }, { height: `${tarjeta.offsetHeight}px` }], { duration: 600, easing: "ease" }));
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const r = JSON.parse(analizar($("funcion").value, $("valor").value));
  const salida = $("salida");
  if (r.error) salida.textContent = r.error;
  else mostrarResultados(r.texto);
  dibujar(r.curva, r.marcas);
  ampliar(!r.error);
});
$("form").addEventListener("reset", () => {
  ampliar(false);
  $("salida").textContent = "Aquí verás dominio, recorrido, intersecciones y el paso a paso.";
  dibujar();
});

// Función al azar con coeficientes pequeños
const num = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const distinto = () => num(1, 6) * (Math.random() < 0.5 ? -1 : 1);
const term = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`);
const PLANTILLAS = [
  () => `${distinto()}*x ${term(distinto())}`,
  () => `x^2 ${term(distinto())}*x ${term(distinto())}`,
  () => `(x ${term(distinto())})/(x ${term(distinto())})`,
  () => `sqrt(x ${term(distinto())})`,
  () => `Abs(x ${term(distinto())})`,
];
$("azar").addEventListener("click", () => {
  $("funcion").value = PLANTILLAS[num(0, PLANTILLAS.length - 1)]();
  $("valor").value = num(-5, 5);
  if (analizar) $("form").requestSubmit();
});
$("ayuda-btn").addEventListener("click", () => $("ayuda").showModal());

dibujar();
iniciar();
