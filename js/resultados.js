// Convierte el texto del análisis en tarjetas por sección.
const SECCIONES = { Dominio: ["🧭", "#8fb6ff"], Recorrido: ["📏", "#6ee7a8"], Intersecciones: ["🎯", "#ffb86b"], "Evaluación": ["🧮", "#ff6b9d"] };

// Notación matemática legible: Interval(-oo, oo) → (−∞; ∞)
function bonito(t) {
  const arg = "((?:[^(),]|\\([^()]*\\))+)";
  t = t.replace(new RegExp(`Interval(?:\\.(open|Lopen|Ropen))?\\(${arg}, ${arg}\\)`, "g"), (_, tipo, a, b) => {
    const izq = a === "-oo" || tipo === "open" || tipo === "Lopen" ? "(" : "[";
    const der = b === "oo" || tipo === "open" || tipo === "Ropen" ? ")" : "]";
    return `${izq}${a}; ${b}${der}`;
  });
  t = t.replace(/Union\((.*)\)/, (_, dentro) => dentro.replaceAll(", ", " ∪ "));
  return t.replace(/\boo\b/g, "∞").replace(/\bReals\b/g, "ℝ").replace(/EmptySet/g, "∅")
    .replace(/\*\*2\b/g, "²").replace(/\*\*3\b/g, "³").replace(/\*\*/g, "^").replace(/\*/g, "·")
    .replace(/sqrt/g, "√").replace(/-(?=[\d∞x√(])/g, "−");
}

function mostrarResultados(texto) {
  const salida = document.getElementById("salida");
  salida.replaceChildren();
  let tarjeta;
  texto.split("\n").forEach((linea) => {
    const titulo = linea.match(/^=== (.+) ===$/)?.[1];
    if (titulo) {
      const [icono, color] = SECCIONES[titulo];
      tarjeta = document.createElement("article");
      tarjeta.style.setProperty("--c", color);
      tarjeta.style.animationDelay = `${salida.children.length * 0.12}s`;
      tarjeta.innerHTML = `<h3>${icono} ${titulo}</h3>`;
      salida.append(tarjeta);
    } else if (linea && tarjeta) {
      const paso = linea.match(/^(\d)\. (.*)$/);
      const clave = linea.startsWith("• ");
      const p = document.createElement("p");
      p.className = clave || /Resultado|Par ordenado|→/.test(linea) ? "destacado" : paso ? "paso" : "";
      if (paso) p.dataset.n = paso[1];
      p.textContent = bonito(paso ? paso[2] : linea.replace(/^• /, ""));
      tarjeta.append(p);
    }
  });
}
