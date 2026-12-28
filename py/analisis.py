"""Lógica matemática: dominio, recorrido, intersecciones, evaluación y puntos del gráfico."""
import json
import math
import re

import sympy as sp
from sympy.calculus.util import continuous_domain, function_range

x = sp.Symbol("x", real=True)
PERMITIDAS = {n: getattr(sp, n) for n in
              "sin cos tan asin acos atan sinh cosh tanh exp log sqrt Abs floor ceiling Piecewise E pi".split()}
NUMERO = re.compile(r"^[+\-]?(\d+(\.\d+)?|\.\d+)(/[+\-]?(\d+(\.\d+)?|\.\d+))?$")


def leer(texto):
    texto = texto.strip().replace("^", "**")
    if len(texto) > 200 or "__" in texto:
        raise ValueError("Expresión inválida o demasiado larga.")
    nombres = set(re.findall(r"[A-Za-z_]+", texto))
    if nombres - set(PERMITIDAS) - {"x"}:
        raise ValueError("Solo se admite la variable x y funciones conocidas.")
    return sp.sympify(texto, locals={**PERMITIDAS, "x": x})


def paso_dominio(f):
    pasos = [f"1. Función: f(x) = {f}", "2. Buscamos los valores que indefinen la función."]
    den = sp.denom(sp.together(f))
    if den != 1:
        pasos.append(f"3. Denominador: {den} ≠ 0")
        ceros = sp.solveset(den, x, sp.S.Reals)
        pasos.append(f"4. El denominador se anula en: {ceros}")
    try:
        pasos.append(f"• Dominio: {continuous_domain(f, x, sp.S.Reals)}")
    except Exception:
        pasos.append("• No se pudo determinar el dominio de forma simbólica.")
    return pasos


def paso_recorrido(f):
    try:
        dominio = continuous_domain(f, x, sp.S.Reals)
        return [f"• Recorrido: {function_range(f, x, dominio)}"]
    except Exception:
        return ["• No se pudo determinar el recorrido de forma simbólica."]


def intersecciones(f):
    pasos, puntos = [], []
    y0 = f.subs(x, 0)
    if y0.is_real and y0.is_finite:
        pasos.append(f"Eje Y: f(0) = {y0} → (0, {y0})")
        puntos.append([0, float(y0), "Intersección Y"])
    else:
        pasos.append("Eje Y: no existe (0 no pertenece al dominio).")
    try:
        ceros = sp.solveset(f, x, sp.S.Reals)
        if isinstance(ceros, sp.FiniteSet) and ceros:
            for c in ceros:
                pasos.append(f"Eje X: f(x) = 0 → ({c}, 0)")
                puntos.append([float(c), 0, "Intersección X"])
        elif ceros == sp.S.EmptySet:
            pasos.append("Eje X: no hay intersecciones reales.")
        else:
            pasos.append(f"Eje X: soluciones {ceros}")
    except Exception:
        pasos.append("Eje X: no se pudo resolver.")
    return pasos, puntos


def evaluar(f, valor):
    valor = valor.strip().replace(",", ".").replace(" ", "")
    if not NUMERO.match(valor):
        return ["Valor de x inválido. Usa un número o una fracción como 3/5."], None
    try:
        a = sp.Rational(valor)
    except (ValueError, ZeroDivisionError):
        return ["Valor de x inválido."], None
    pasos = [f"1. Sustitución: x = {a}", f"2. f({a}) = {f.subs(x, a, evaluate=False)}"]
    r = sp.simplify(f.subs(x, a))
    if not (r.is_real and r.is_finite):
        return pasos + ["3. El punto está fuera del dominio."], None
    pasos += [f"3. Resultado: f({a}) = {r} ≈ {float(r):.4f}", f"4. Par ordenado: ({a}, {r})"]
    return pasos, [float(a), float(r), "Punto evaluado"]


def muestrear(f, desde=-70, hasta=70, n=4200):
    g = sp.lambdify(x, f, "math")
    puntos = []
    for i in range(n + 1):
        v = desde + (hasta - desde) * i / n
        try:
            y = float(g(v))
            puntos.append([v, y if math.isfinite(y) and abs(y) <= 1e4 else None])
        except Exception:
            puntos.append([v, None])
    return puntos


def analizar(funcion, valor=""):
    try:
        f = leer(funcion)
    except Exception as e:
        return json.dumps({"error": str(e) if isinstance(e, ValueError) else "Función inválida."})
    cortes, marcas = intersecciones(f)
    texto = ["=== Dominio ===", *paso_dominio(f), "", "=== Recorrido ===", *paso_recorrido(f),
             "", "=== Intersecciones ===", *cortes]
    if valor.strip():
        pasos, punto = evaluar(f, valor)
        texto += ["", "=== Evaluación ===", *pasos]
        if punto:
            marcas.append(punto)
    return json.dumps({"texto": "\n".join(texto), "curva": muestrear(f), "marcas": marcas})
