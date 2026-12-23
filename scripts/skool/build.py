#!/usr/bin/env python3
"""Genera las dos landings de campaña (blanca y azul) como plantillas nativas de Elementor.
Uso: build.py media.json claro|azul salida.php      (media.json: {"archivo": {"id": 1, "url": "https://..."}})
Los textos, cifras y reseñas marcados como ejemplo se cambian en Elementor antes de lanzar la campaña."""
import json, sys, hashlib
M = json.load(open(sys.argv[1])); T = sys.argv[2]; O = T == 'azul'; _n = [0]
TXT, MUT, ACC = ('#F5F9FF', '#A3B8DC', '#35C3FF') if O else ('#1B1F2A', '#6B7280', '#1463FF')
REG, LOGIN = '/?auren_unirse=mensual', '/wp-login.php'
PRECIO, MES, ALUMNOS = '$10 USD', '$10 USD/mes', '753'

def uid(): _n[0] += 1; return hashlib.md5(f'skool-{T}-{_n[0]}'.encode()).hexdigest()[:7]
def px(v): return {'unit': 'px', 'size': v, 'sizes': []}
def pct(v): return {'unit': '%', 'size': v, 'sizes': []}
def box(t, r=None, b=None, l=None, unit='px'):
    r = t if r is None else r; b = t if b is None else b; l = r if l is None else l
    return {'unit': unit, 'top': str(t), 'right': str(r), 'bottom': str(b), 'left': str(l), 'isLinked': t == r == b == l}
def gap(v): return {'unit': 'px', 'size': v, 'column': str(v), 'row': str(v), 'isLinked': True}
def typ(size, w=400, lh=None, m=None, lhm=None):
    d = {'typography_typography': 'custom', 'typography_font_family': 'Roboto', 'typography_font_size': px(size), 'typography_font_weight': str(w), 'typography_line_height': px(lh or round(size * 1.4)), 'typography_letter_spacing': px(0)}
    if m: d['typography_font_size_mobile'] = px(m); d['typography_line_height_mobile'] = px(lhm or round(m * 1.4))
    return d
def img(f, alt=''): return {'url': M[f]['url'], 'id': M[f]['id'], 'alt': alt, 'source': 'library', 'size': ''}
def link(u): return {'url': u, 'is_external': '', 'nofollow': '', 'custom_attributes': ''}
def ico(v): return {'value': v, 'library': 'fa-solid'}
def C(kids, title='', cls='', dir='column', g=0, pad=None, **s):
    d = {'container_type': 'flex', 'content_width': 'full', 'flex_direction': dir, 'flex_gap': gap(g), 'padding': pad or box(0), '_title': title, 'css_classes': cls, **s}
    if dir == 'row': d.setdefault('flex_direction_mobile', 'row'); d.setdefault('flex_wrap', 'nowrap'); d.setdefault('flex_wrap_mobile', d['flex_wrap'])
    if 'width' in d: d.setdefault('width_tablet', d['width']); d.setdefault('width_mobile', d['width'])
    return {'id': uid(), 'elType': 'container', 'isInner': False, 'settings': d, 'elements': kids}
def W(kind, s, cls='', title=''):
    s = dict(s)
    if cls: s['_css_classes'] = cls
    if title: s['_title'] = title
    return {'id': uid(), 'elType': 'widget', 'widgetType': kind, 'isInner': False, 'settings': s, 'elements': []}
AUTO = {'_element_width': 'auto'}
def H(t, tag='div', color=TXT, cls='', url='', **s):
    d = {'title': t, 'header_size': tag, 'title_color': color, **s}
    if url: d['link'] = link(url)
    return W('heading', d, cls)
def P(html, color=TXT, cls='', **s): return W('text-editor', {'editor': html, 'text_color': color, **s}, cls)
def IMG(f, alt='', cls='', title='', **s): return W('image', {'image': img(f, alt), 'image_size': 'full', **s}, cls, title)
def ICON(v, size=20, cls='', **s): return W('icon', {'selected_icon': ico(v), 'primary_color': TXT, 'size': px(size), **AUTO, **s}, cls)
def STARS(size=16, n=5, **s): return W('rating', {'rating_scale': px(5), 'rating_value': n, 'icon_size': px(size), 'icon_gap': px(1), 'icon_color': '#F8B823', **AUTO, **s})
def BTN(t, url, cls='', **s):
    return W('button', {'text': t, 'link': link(url), 'align': 'justify', 'content_align': 'center', 'button_text_color': '#021033' if O else '#FFFFFF', 'hover_color': '#021033' if O else '#FFFFFF',
        'background_background': 'gradient', 'background_color': '#7ADFFF' if O else '#1F6EFF', 'background_color_b': '#35B4FF' if O else '#0F55EE', 'background_gradient_angle': {'unit': 'deg', 'size': 100, 'sizes': []},
        'border_radius': box(8), 'text_padding': box(15, 20), **typ(16, 700, 20), **s}, ('sk-btn ' + cls).strip())
def VID(f, poster, title):
    return W('video', {'video_type': 'hosted', 'hosted_url': {'url': M[f]['url'], 'id': M[f]['id']}, 'controls': 'yes', 'play_on_mobile': 'yes', 'show_image_overlay': 'yes', 'image_overlay': img(poster, title), 'image_overlay_size': 'full', 'show_play_icon': 'yes', 'play_icon': ico('fas fa-play'), 'play_icon_color': '#FFFFFF', 'play_icon_size': px(30), 'aspect_ratio': '169'}, '', title)

UNIRSE = f'UNIRSE {MES}'
NOMBRE = 'Auren FX | Trading desde Cero'

app = C([C([IMG('icono.webp', 'Auren FX', 'sk-icono', **AUTO),
    C([H('Auren FX', **typ(15, 700, 19)), H('Descarga la app de Auren', 'div', MUT, **typ(13, 400, 17))], 'Texto', _flex_size='grow', width=px(0)),
    BTN('DESCARGAR', '#app', 'sk-abrir', align='right', border_radius=box(99), text_padding=box(8, 17), **AUTO, **typ(13, 700, 17))],
    'Contenido', 'sk-ancho', 'row', 12, flex_align_items='center')], 'Aviso superior de la app', 'sk-app')

barra = C([C([IMG('icono.webp', 'Auren FX', 'sk-icono', **AUTO), H(NOMBRE, 'div', _flex_size='grow', **typ(17, 700, 21, 15, 19)),
    H('INICIAR SESIÓN', 'div', MUT, 'sk-entrar', LOGIN, **AUTO, **typ(14, 700, 18))], 'Contenido', 'sk-ancho', 'row', 12, flex_align_items='center')],
    'Barra con nombre', 'sk-barra', html_tag='header')

titulo = C([C([H(NOMBRE, 'h1', **typ(26, 700, 32, 20, 25)),
    C([STARS(17), H('5.0 · Reseñas de ejemplo', 'div', MUT, **AUTO, **typ(15, 500, 20, 14, 18))], 'Calificación', '', 'row', 8, flex_align_items='center')], 'Título', _flex_size='grow', width=px(0), g=5),
    ICON('fas fa-heart', 20, 'sk-corazon sk-linea')], 'Nombre y calificación', '', 'row', 12, flex_align_items='center')

FOTOS = [(f'portada-alfredo-{T}.webp', 'Alfredo Marentes, instructor de Auren FX: trading desde cero', 'Portada'), (f'ruta-{T}.webp', 'Tu ruta paso a paso dentro de Auren', 'Ruta'), (f'riesgo-{T}.webp', 'Primero, cuida tu capital: entrada, objetivo y límite de pérdida', 'Riesgo'), (f'app-{T}.webp', 'Clases, sesiones en vivo y comunidad en un solo lugar', 'Plataforma')]
galeria = C([C([IMG(f, a, '', 'Foto · ' + t) for f, a, t in FOTOS] + [VID('conoce-alfredo.mp4', 'conoce.webp', 'Video · Conoce Auren'), VID('como.mp4', 'como.webp', 'Video · Cómo funciona')], 'Fotos y videos (en orden)', 'sk-fotos', 'row', 0, flex_wrap='nowrap'),
    C([IMG(f, '', '', 'Miniatura · ' + t) for f, a, t in FOTOS] + [IMG('conoce-alfredo-mini.webp', '', '', 'Miniatura · Conoce Auren'), IMG('como-mini.webp', '', '', 'Miniatura · Cómo funciona')], 'Miniaturas (mismo orden)', 'sk-minis', 'row', 8, flex_wrap='nowrap')], 'Galería', 'sk-galeria', g=10)

dato = lambda ic, t: C([ic, H(t, 'div', **AUTO, **typ(16, 500, 22, 15, 20))], t, 'sk-dato', 'row', 10, flex_align_items='center')
datos = C([dato(ICON('fas fa-lock', 19, 'sk-linea'), 'Privado'), dato(ICON('fas fa-user-friends', 21, 'sk-linea'), f'{ALUMNOS} estudiantes'), dato(ICON('fas fa-tag', 19, 'sk-linea'), MES), dato(IMG('alfredo.webp', '', 'sk-icono sk-mini', **AUTO), 'Por Alfredo Marentes')],
    'Datos', 'sk-datos', 'row', 0, flex_wrap='wrap')

L = lambda *a: ''.join(f'<p>{x}</p>' for x in a)
desc = P(L('🏆 Comunidad para aprender trading desde cero',
    'No es un curso para aprender a “picar botones”.<br>Aquí aprendes a entender el mercado, cuidar tu capital y operar con un plan.',
    '<br>'.join('✅ ' + x for x in ['Qué es el trading y cómo funciona el mercado', 'Qué es un bróker y cómo elegirlo', 'Tu cuenta, configurada paso a paso', 'Cómo leer velas y gráficas', 'Entrada, objetivo y límite de pérdida', 'Cuánto arriesgar en cada operación', 'Cómo armar tu plan y seguirlo']),
    'Y no te quedas solo con las clases.',
    'En las sesiones EN VIVO analizamos el mercado, revisamos ejemplos y resolvemos tus dudas.',
    f'🎓 {ALUMNOS} estudiantes<br>📚 Cursos paso a paso, a tu ritmo<br>🔴 Sesiones en vivo<br>💬 Comunidad, grupos y foros<br>⭐ Niveles y logros por estudiar',
    '⛔ Cancela cuando quieras',
    '⚠️ El trading implica riesgo. Aquí aprendes a manejarlo; no prometemos ganancias.'), cls='sk-texto', **typ(16, 400, 25, 16, 24))

EJ = ['Reseña de ejemplo. Aquí va lo que cuente un estudiante: cómo llegó a Auren, qué sabía antes de empezar y qué entiende ahora del mercado. Cámbiala por una reseña real antes de lanzar la campaña.',
      'Reseña de ejemplo. Este espacio sirve para una opinión sobre las clases: si fueron claras, qué lección le ayudó más y cómo avanzó a su ritmo. Cámbiala por una reseña real antes de lanzar la campaña.',
      'Reseña de ejemplo. Aquí queda bien una opinión sobre las sesiones en vivo: qué dudas resolvió y cómo le explicaron. Cámbiala por una reseña real antes de lanzar la campaña.',
      'Reseña de ejemplo. Aquí va una opinión sobre la comunidad: cómo le respondieron, qué aprendió de los demás y por qué sigue dentro. Cámbiala por una reseña real antes de lanzar la campaña.',
      'Reseña de ejemplo. Este espacio es para alguien que empezó sin experiencia y cuenta sus primeros pasos en la plataforma. Cámbiala por una reseña real antes de lanzar la campaña.',
      'Reseña de ejemplo. Aquí va una opinión sobre el manejo de riesgo: qué hacía antes y qué hace distinto ahora. Cámbiala por una reseña real antes de lanzar la campaña.',
      'Reseña de ejemplo. Aquí va una opinión breve y directa de un estudiante sobre su experiencia. Cámbiala por una reseña real antes de lanzar la campaña.']
VERDE = '#4ADE9A' if O else '#12834C'
def res(i, t):
    return C([IMG(f'avatar-{i % 6}.webp', '', 'sk-cara', **AUTO), C([C([H(f'Estudiante {i + 1}', 'h3', **AUTO, **typ(16, 700, 21)), STARS(16)], 'Nombre', '', 'row', 10, flex_align_items='center', flex_wrap='wrap'),
        P(f'<p>{t}</p>', cls='sk-opinion', **typ(16, 400, 23)), H(f'mes y año · <span style="color:{VERDE}">Tiempo como estudiante</span>', 'div', MUT, **typ(14, 400, 19))], 'Reseña', 'sk-burbuja', g=6, _flex_size='grow', width=px(0))],
        f'Reseña {i + 1}', 'sk-resena', 'row', 10, flex_align_items='flex-start')
resenas = C([C([STARS(22, 1, rating_scale=px(1)), H('5.0 · Reseñas de ejemplo', 'h2', _flex_size='grow', **typ(21, 700, 28, 19, 25)), ICON('fas fa-sliders-h', 17, 'sk-orden')], 'Encabezado de reseñas', '', 'row', 8, flex_align_items='center'),
    C([res(i, t) for i, t in enumerate(EJ)], 'Lista de reseñas', 'sk-lista', g=18), H('Ver más', 'div', MUT, 'sk-mas', '#', **AUTO, **typ(16, 700, 22))], 'Reseñas', 'sk-resenas', g=20)
legal = P('<p>Auren FX &nbsp;·&nbsp; <a href="/privacy-policy/">privacidad</a>, <a href="/terms-of-service/">términos</a></p>', MUT, 'sk-legal', align='center', **typ(13, 400, 20))

izq = C([titulo, galeria, datos, BTN(UNIRSE, REG, 'sk-unirse'), desc, resenas, legal], 'Contenido principal', 'sk-hoja', g=18)
cifra = lambda n, t: C([H(n, 'div', align='center', **typ(19, 700, 24)), H(t, 'div', MUT, align='center', **typ(13, 400, 17))], t, _flex_size='grow', width=px(0))
der = C([C([IMG(f'portada-alfredo-{T}.webp', '', 'sk-tapa'), C([H(NOMBRE, 'h2', **typ(19, 700, 25)), P('<p>Aprende a entender el mercado, cuidar tu capital y operar con un plan.</p>', cls='sk-texto', **typ(15, 400, 22)),
    C([cifra(ALUMNOS, 'Estudiantes'), cifra('3', 'Cursos'), cifra(PRECIO, 'Al mes')], 'Cifras', 'sk-cifras', 'row', 0), BTN(UNIRSE, REG)], 'Texto', g=16, pad=box(18, 18, 20))], 'Tarjeta', 'sk-tarjeta')], 'Tarjeta lateral (solo computadora)', 'sk-lado', hide_mobile='hidden-mobile', hide_tablet='hidden-tablet')
fija = C([C([BTN(UNIRSE, REG)], 'Contenido', 'sk-ancho')], 'Botón fijo en celular', 'sk-fija', hide_desktop='hidden-desktop')
aviso = C([IMG('icono.webp', '', 'sk-icono sk-grande', **AUTO), H('La app de Auren está en camino', 'h2', align='center', **typ(23, 700, 29)), P('<p>Mientras tanto, inscríbete y toma tus clases desde el navegador de tu celular o computadora.</p>', MUT, align='center', cls='sk-texto', **typ(16, 400, 24)), BTN(UNIRSE, REG)],
    'Ventana de la app (se abre con DESCARGAR)', 'sk-aviso', g=16, flex_align_items='center')

page = [C([app, barra, C([izq, der], 'Columnas', 'sk-ancho sk-cols', 'row', 28, flex_direction_tablet='column', flex_direction_mobile='column', flex_align_items='flex-start', html_tag='main'), fija, aviso], f'Landing {"azul" if O else "blanca"}', f'sk sk-{T}')]
js = json.dumps(page, ensure_ascii=False, separators=(',', ':'))
assert "\nJSON" not in js
open(sys.argv[3], 'w').write("<?php\ndefined('ABSPATH') || exit;\nreturn <<<'JSON'\n" + js + "\nJSON;\n")
print(T, _n[0], 'elementos')
