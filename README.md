# Función Lab

Analizador de funciones: dominio, recorrido, intersecciones, evaluación paso a paso y gráfico.
Proyecto de Álgebra para la Computación, adaptado de escritorio (Python, PyQt6) a la web.

## Uso
    python -m http.server 8000
Abrir http://localhost:8000 (también funciona abriendo index.html). Necesita internet: descarga Pyodide y SymPy.

Ejemplos: `(x-1)/(x+2)`, `sqrt(x+1)`, `x**2 - 4`. Para potencias sirve `^` o `**`.

## Arquitectura
    index.html       Interfaz
    css/estilo.css   Estilos y animaciones
    js/app.js        Carga Python y maneja el formulario
    js/grafico.js    Gráfico en canvas
    js/resultados.js Tarjetas con el paso a paso
    py/analisis.py   Lógica matemática con SymPy
    js/python.js     Copia de analisis.py que usa la página (actualizar si se edita)

## Límites
El gráfico se puede arrastrar y acercar; la curva se calcula entre x = -70 y 70. Algunas funciones no tienen solución simbólica.

## Publicar en Vercel
Subir a GitHub e importar con el preset "Other", sin comandos.
