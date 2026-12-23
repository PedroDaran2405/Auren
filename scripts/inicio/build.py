#!/usr/bin/env python3
"""Genera la plantilla nativa de Elementor de la página de inicio.
Uso: build.py media.json salida.json   (media.json: {"archivo.webp": {"id": 1, "url": "https://..."}})
Solo usa elementos del Elementor gratuito. Después de publicar, la página se edita en Elementor: volver
a cargar esta plantilla reemplazaría lo editado."""
import json, sys, hashlib
M = json.load(open(sys.argv[1])); _n = [0]
AU, GREY, SOFT, WHITE = '#35C3FF', '#8E95A3', '#BFC5CF', '#FFFFFF'
REG, COM = '/register/', '/news-feed/'

def uid(): _n[0] += 1; return hashlib.md5(f'auren{_n[0]}'.encode()).hexdigest()[:7]
def px(v): return {'unit': 'px', 'size': v, 'sizes': []}
def pct(v): return {'unit': '%', 'size': v, 'sizes': []}
def box(t, r=None, b=None, l=None, unit='px'):
    r = t if r is None else r; b = t if b is None else b; l = r if l is None else l
    return {'unit': unit, 'top': str(t), 'right': str(r), 'bottom': str(b), 'left': str(l), 'isLinked': t == r == b == l}
def gap(c, r=None): r = c if r is None else r; return {'unit': 'px', 'size': c, 'column': str(c), 'row': str(r), 'isLinked': c == r}
def typ(size, w=400, lh=None, ls=None, m=None, t=None, lhm=None, p='typography'):
    d = {f'{p}_typography': 'custom', f'{p}_font_family': 'Inter', f'{p}_font_size': px(size), f'{p}_font_weight': str(w)}
    if lh: d[f'{p}_line_height'] = px(lh)
    if ls is not None: d[f'{p}_letter_spacing'] = px(ls)
    if t: d[f'{p}_font_size_tablet'] = px(t); d[f'{p}_line_height_tablet'] = px(round(t * (lh or t*1.4) / size))
    if m: d[f'{p}_font_size_mobile'] = px(m); d[f'{p}_line_height_mobile'] = px(lhm or round(m * (lh or m*1.4) / size))
    if m and ls: d[f'{p}_letter_spacing_mobile'] = px(round(ls * m / size, 2))
    return d
def img(f, alt=''): return {'url': M[f]['url'], 'id': M[f]['id'], 'alt': alt, 'source': 'library', 'size': ''}
def link(u): return {'url': u, 'is_external': '', 'nofollow': '', 'custom_attributes': ''}
def ico(v, lib='fa-solid'): return {'value': v, 'library': lib}

def C(kids, title='', cls='', dir='column', g=0, pad=None, width=None, **s):
    d = {'container_type': 'flex', 'content_width': 'full', 'flex_direction': dir, 'flex_gap': gap(g) if isinstance(g, (int, float)) else g, 'padding': pad or box(0)}
    if title: d['_title'] = title
    if cls: d['css_classes'] = cls
    if width is not None: d['width'] = width if isinstance(width, dict) else px(width)
    d.update(s); return {'id': uid(), 'elType': 'container', 'isInner': False, 'settings': d, 'elements': kids}
def W(kind, s, cls='', title=''):
    s = dict(s)
    if cls: s['_css_classes'] = cls
    if title: s['_title'] = title
    return {'id': uid(), 'elType': 'widget', 'widgetType': kind, 'isInner': False, 'settings': s, 'elements': []}
def H(text, tag='h2', color=WHITE, cls='', align=None, **t):
    d = {'title': text, 'header_size': tag, 'title_color': color, **t}
    if align: d['align'] = align
    return W('heading', d, cls)
def P(html, color=GREY, cls='', align=None, **t):
    d = {'editor': html if html.startswith('<') else f'<p>{html}</p>', 'text_color': color, **(t or typ(20, 400, 28, m=17, lhm=25))}
    if align: d['align'] = align
    return W('text-editor', d, cls)
def IMG(f, alt='', cls='', w=None, **s):
    d = {'image': img(f, alt), 'image_size': 'full', **s}
    if w: d['width'] = w if isinstance(w, dict) else px(w)
    return W('image', d, cls)
def ICON(v, size, color=WHITE, cls='', lib='fa-solid', **s): return W('icon', {'selected_icon': ico(v, lib), 'primary_color': color, 'size': px(size), 'align': 'left', **s}, cls)
def BTN(text, url, cls='', full=False, align=None, pad=None, **s):
    d = {'text': text, 'link': link(url), 'selected_icon': ico('fas fa-arrow-right'), 'icon_align': 'row-reverse', 'icon_indent': px(12), 'button_text_color': WHITE, 'hover_color': WHITE,
         'background_background': 'classic', 'background_color': 'rgba(53,195,255,0.13)', 'button_background_hover_background': 'classic', 'button_background_hover_color': 'rgba(53,195,255,0.26)',
         'border_border': 'solid', 'border_width': box(1), 'border_color': AU, 'button_hover_border_color': '#8FE0FF', 'border_radius': box(4), 'text_padding': pad or box(11, 18, 11, 20),
         'button_box_shadow_box_shadow_type': 'yes', 'button_box_shadow_box_shadow': {'horizontal': 2, 'vertical': 2, 'blur': 16, 'spread': 0, 'color': 'rgba(41,160,255,0.36)'}, 'button_box_shadow_box_shadow_position': 'inset', **typ(16, 500, 24)}
    if full: d['align'] = 'justify'; d['content_align'] = 'center'
    elif align: d['align'] = align
    d['align_mobile'] = s.pop('align_mobile', 'justify'); d['content_align_mobile'] = 'center'; d.update(s)
    return W('button', d, ('au-btn ' + cls).strip())
def TAG(t, align='center'): return H(t, 'div', AU, 'au-tag', align, **typ(16, 600, 24, m=15))
def H2(t, cls='au-izq', align='center'): return H(t, 'h2', WHITE, cls, align, **typ(48, 700, 50, -1.92, m=34, t=42, lhm=37))
def LIST(items, **s): return W('icon-list', {'icon_list': [{'_id': uid(), 'text': t, 'selected_icon': ico(i, l) if i else {'value': '', 'library': ''}, 'link': link(u) if u else link('')} for t, i, l, u in items], **s}, s.pop('cls', ''))
def SEC(kids, title, cls='au-glow', pad=None, g=48, id='', **s):
    inner = C(kids, 'Contenido', width=px(1224), pad=box(0, 20), g=g, flex_align_items='stretch', **s)
    d = {'pad': pad or box(128, 0), 'padding_mobile': box(80, 0), 'flex_align_items': 'center', 'html_tag': 'section'}
    if id: d['_element_id'] = id
    return C([inner], title, cls, **d)
ALUM = lambda cls='au-zoom', j='center': C([IMG('alumnos.webp', 'Alumnos de Auren', w=60, _element_width='auto'), H('5,000+ alumnos felices', 'div', **typ(14, 500, 24), _element_width='auto')], 'Alumnos', cls, 'row', 6, flex_align_items='center', flex_justify_content=j, flex_justify_content_mobile='center')
CARD = dict(background_background='classic', background_color='#080D15', border_border='solid', border_width=box(1), border_color='#131C2A', border_radius=box(8))
page = []

# 01 Barra superior
bar = lambda *k: C(list(k), 'Dato', '', 'row', 8, width={'unit': 'px', 'size': '', 'sizes': []}, flex_align_items='center', flex_justify_content='center', _flex_size='none')
bt = lambda t: H(t, 'div', **typ(18, 400, 24, m=16, t=14), _element_width='auto')
page.append(C([C([bar(IMG('alumnos.webp', '', w=64, _element_width='auto'), bt('<strong>5,000+</strong> alumnos felices')), bar(IMG('auren-toro.png', '', w=24, _element_width='auto', css_filters_css_filter='custom', css_filters_brightness=px(200), css_filters_saturate=px(0)), bt('<strong>Auren</strong> 5,000+ alumnos felices')), bar(bt('<strong>$15,000,000+</strong> en ganancias generadas'))],
    'Datos', 'au-barra', 'row', 24, width=px(1290), pad=box(0, 20), flex_justify_content='space-between', flex_justify_content_mobile='center', flex_align_items='center')],
    '01 · Barra superior', pad=box(12, 0), min_height=px(56), flex_align_items='center', flex_justify_content='center', background_background='gradient', background_color='#0A4C9B', background_color_b='#0B62C4', background_gradient_angle={'unit': 'deg', 'size': 90}))

# 02 Menú
menu = [('Beneficios', '', '', '#beneficios'), ('Testimonios', '', '', '#testimonios'), ('Reseñas', '', '', '#resenas'), ('Planes', '', '', '#planes'), ('Fundador', '', '', '#fundador')]
page.append(C([C([
    IMG('auren-toro.png', 'Auren FX', w=40, link_to='custom', link=link('/'), align='left', _element_width='auto'),
    LIST(menu, cls='au-menu', view='inline', space_between=px(24), text_color='#E6E6E6', text_color_hover=WHITE, **typ(16, 400, 24, p='icon_typography'), _element_width='auto'),
    BTN('Empieza hoy', REG, 'au-cta-menu', _element_width='auto'),
    ICON('fas fa-bars', 26, cls='au-burger', _element_width='auto')],
    'Menú', '', 'row', 24, width=px(1184), pad=box(0, 12), padding_mobile=box(0, 8), flex_justify_content='space-between', flex_align_items='center')],
    '02 · Menú fijo', 'au-nav', pad=box(12, 0), padding_mobile=box(14, 12), flex_align_items='center', html_tag='header'))

# 03 Portada
pill = lambda t: H(t, 'div', **typ(14, 600, 20, m=12), _element_width='auto', _padding=box(6, 16), _padding_mobile=box(5, 11), _background_background='gradient', _background_color='rgba(53,150,255,0.05)', _background_color_b='rgba(53,170,255,0.34)', _border_border='solid', _border_width=box(1), _border_color=AU, _border_radius=box(40))
page.append(C([
    C([C([
        C([pill('99% de éxito'), pill('Trading en vivo'), pill('Soporte 1 a 1')], 'Etiquetas', 'au-izq', 'row', 8, flex_justify_content_mobile='center'),
        H('<span class="au-mark">Gana un extra de<br><u>$3,000-$5,000</u></span> al mes con day trading', 'h1', WHITE, 'au-izq', 'left', align_mobile='center', **typ(64, 700, 70, -2.56, m=39, t=54, lhm=43)),
        P('<p>Llevamos a traders de <span class="au-w">NO SER RENTABLES</span> a <span class="au-w">SER CONSISTENTES</span> con nuestras <span class="au-chip vivo">sesiones en vivo</span><span class="au-chip alerta">alertas en tiempo real</span><span class="au-chip recurso">recursos</span>y <span class="au-chip comunidad">comunidad</span></p>', GREY, 'au-izq', 'left', align_mobile='center', **typ(20, 400, 38, m=17, lhm=35)),
        C([BTN('Empieza a ganar hoy', REG, 'au-sube', full=True)], 'Botón', width=px(300), width_mobile=pct(100), pad=box(16, 0, 0)),
        ALUM('au-zoom', 'flex-start')], 'Texto', width=px(695), width_tablet=pct(100), g=24)], 'Contenido', width=px(1224), pad=box(0, 20)),
    IMG('tablero-comunidad.webp', 'Tablero de la comunidad Auren', 'au-board')],
    '03 · Portada', 'au-hero', pad=box(120, 0, 800), padding_mobile=box(48, 0, 520), flex_align_items='center', html_tag='section'))

# 04 Cifras
stat = lambda n, t: C([H(n, 'h2', WHITE, 'au-num', 'center', **typ(40, 700, 48, -1.6, m=32)), P(t, align='center', **typ(16, 400, 24))], 'Cifra', 'au-card au-sube', g=16, pad=box(32), _flex_size='grow', width={'unit': '%', 'size': 30, 'sizes': []}, width_mobile=pct(100), **CARD)
page.append(SEC([C([stat('50,000+', 'Miembros en la comunidad'), stat('4.98/5', 'Estrellas de calificación'), stat('10,000+', 'Horas de trading en vivo')], 'Cifras', '', 'row', 32, flex_direction_mobile='column', flex_gap_mobile=gap(14), flex_wrap='nowrap')], '04 · Cifras', '', box(0, 0, 128)))

# 05 Beneficios
def ben(n, icon, t, d, glow=None, lib='fa-solid'):
    s = dict(CARD)
    if glow: s.update(background_background='gradient', background_color='#0A3F7A' if glow == 1 else '#0B4A8E', background_color_b='#080D15', background_color_stop=pct(0), background_color_b_stop=pct(62), background_gradient_type='radial', background_gradient_position='center right' if glow == 1 else 'top right')
    return C([C([ICON(icon, 22, lib=lib), H(t, 'h3', **typ(18, 700, 24)), P(d, **typ(16, 400, 24))], 'Texto', g=12, pad=box(32, 24, 0)),
              IMG(f'beneficio-{n}.webp', t, 'au-art' + (' au-fade' if n in (1, 5) else ''), w=pct(100))], t, 'au-card au-sube', g=8, min_height=px(400), **s)
bens = [ben(1, 'fas fa-chart-area', 'Alertas de compra y venta en tiempo real', 'No te pierdas ninguna oportunidad: recibe al instante las entradas y salidas que toman nuestros mentores.'),
    ben(2, 'fas fa-broadcast-tower', 'Sesiones de trading en vivo', 'Hacemos sesiones en vivo por Zoom en la apertura y el cierre del mercado. Mira las operaciones en tiempo real y aprende de ellas.', 1),
    ben(3, 'fas fa-chart-area', 'Recursos educativos invaluables', 'Accede a una colección completa de recursos. Después de enseñar a más de 10,000 traders, sabemos cómo ponerte un paso adelante.'),
    ben(4, 'fas fa-headset', 'Acompañamiento y soporte 24/7', 'Estamos para ayudarte cuando lo necesites: tienes acceso ilimitado a asesoría privada 1 a 1 por mensaje directo.'),
    ben(5, 'fas fa-chart-area', 'Noticias y análisis del mercado', 'Entérate de qué vigilar y cuándo. Enviamos avisos constantes sobre las próximas noticias.'),
    ben(6, 'fas fa-users', 'Acceso a la comunidad VIP', 'Convive con traders que van por lo mismo que tú. Comparte ideas, resuelve dudas y aprende en grupo todos los días.', 2)]
grid = C(bens, 'Tarjetas', 'au-rail-movil', container_type='grid', grid_columns_grid={'unit': 'fr', 'size': 3, 'sizes': []}, grid_columns_grid_tablet={'unit': 'fr', 'size': 2, 'sizes': []}, grid_columns_grid_mobile={'unit': 'fr', 'size': 1, 'sizes': []}, grid_rows_grid={'unit': 'fr', 'size': 2, 'sizes': []}, grid_rows_grid_tablet={'unit': 'fr', 'size': 3, 'sizes': []}, grid_gaps=gap(16))
def HEAD(tag, h, p=None, w=680, align='center'):
    return C([TAG(tag, align), H2(h, align=align)] + ([P(p, GREY, 'au-izq', align)] if p else []), 'Encabezado', width=px(w), g=18, _flex_align_self='center' if align == 'center' else 'flex-start')
page.append(SEC([HEAD('BENEFICIOS', '¿Por qué <span class="au-mark"><u>Auren?</u></span>', 'Auren está diseñado para darte las herramientas, la guía y el apoyo de una comunidad para llegar a <span class="au-w">ser consistente y operar con tranquilidad.</span>'), grid], '05 · Beneficios', id='beneficios'))

# 06 Testimonios
names = ['Mariana', 'Luis', 'Diego', 'Sofía', 'Andrés', 'Karla', 'Iván', 'Renata', 'Óscar', 'Paola', 'Hugo', 'Elena', 'Marco', 'Daniela', 'Raúl']
rev = ['Las sesiones explican el porqué de cada operación. He aprendido estrategias mejores que las mías y, si pudiera regresar, empezaría aquí mi camino en la inversión.', '¡Wow! Llevo como una semana y ya conocí gente increíble. Definitivamente es el lugar si de verdad te quieres enfocar.', 'Auren está de locos. Ya aprendí muchísimo de la gente que está adentro y de la guía gratuita. No puedo esperar para ponerlo en práctica.', 'Me encanta el conocimiento y el apoyo que hay aquí. Estar en una comunidad así inspira y me mantiene en camino a mis metas. Me veo quedándome un buen rato y pasando a VIP más adelante para aprovechar todos los beneficios. 10/10', 'Educación clara desde el primer día. Estoy leyendo la guía y se entiende facilísimo, y lo dice alguien que odia leer. Además entran en vivo y responden las preguntas de todos...', 'Comunidad activa. Se nota que al equipo de verdad le importa y le echa ganas. Son transparentes y conviven con todos, muy distinto a otras plataformas.', 'Se toman el tiempo de desglosar cada operación y de responder preguntas para que la gente aprenda a operar.', '¡Muy buena comunidad! Siempre hay varias personas compartiendo su perspectiva de lo que ven en el mercado.', 'He aprendido mucho sobre gráficas y, en especial, sobre patrones. Sin duda me ayudó a tener más claridad en cada decisión. Además, muy buen trato.', 'Gran comunidad: explican el trading en partes tan sencillas que cualquiera las entiende.', 'Hacen que el trading sea simple y de verdad ENSEÑAN. Si vas empezando y te llama la atención este mundo, no busques más...', 'Me encanta el estilo de operar y el orden del plan. Con ganas de seguir creciendo con ustedes 💯', 'No es solo un servicio: es un lugar donde te conectas con gente que piensa como tú, y sus ideas suman muchísimo a lo que ya sabes.', 'Alertas, clases y mucho más. ¡Excelente educación!', 'Los sigo desde hace tiempo y son de lo más transparente que hay. He aprendido desde el primer día y me ayudaron a llevar mi trading al siguiente nivel.']
AV = [1, 0, 3, 4, 5, 1, 2, 4, 0, 1, 3, 4, 5, 1, 2]
stars = lambda c, a='left': W('rating', {'rating_scale': px(5), 'rating_value': 5, 'icon_color': c, 'icon_size': px(16), 'icon_gap': px(5), 'icon_alignment': 'center' if a == 'center' else 'start'})
def review(i):
    return C([C([stars(AU), P(rev[i], WHITE, **typ(16, 400, 24))], 'Reseña', g=16),
        C([IMG(f'avatar-{AV[i]}.webp', '', w=44, image_border_radius=box(50, unit='%'), _element_width='auto'),
           C([H(f'{names[i]} · ejemplo', 'div', **typ(16, 600, 22)), P(f'Se unió el {25 - i} de junio de 2026.', **typ(14, 400, 20))], 'Nombre', g=2, width=px(240))], 'Alumno', '', 'row', 16, flex_align_items='center', flex_wrap='nowrap')],
        f'Reseña {i + 1}', 'au-card', width=px(378), pad=box(24), min_height=px(394), flex_justify_content='space-between', **CARD)
score = C([C([IMG('auren-toro.png', '', w=26, _element_width='auto', css_filters_css_filter='custom', css_filters_brightness=px(200), css_filters_saturate=px(0)), H('Auren', 'div', **typ(26, 700, 30, -1), _element_width='auto')], 'Marca', '', 'row', 8, flex_justify_content='center', flex_align_items='center'),
    H('4.98', 'div', WHITE, '', 'center', **typ(64, 700, 64, -2.56)), stars(WHITE, 'center'), P('156 reseñas verificadas', '#E2E8F0', align='center', **typ(16, 400, 24)),
    W('button', {'text': 'Ver reseñas', 'link': link('#resenas'), 'align': 'center', 'button_text_color': '#0A0A0A', 'background_background': 'classic', 'background_color': WHITE, 'button_background_hover_background': 'classic', 'button_background_hover_color': '#D5F1FF', 'border_radius': box(52), 'text_padding': box(9, 22), **typ(14, 600, 20)})],
    'Calificación', 'au-card', width=px(378), width_mobile=pct(100), _flex_size='none', min_height=px(394), pad=box(24), g=16, flex_justify_content='center', **{**CARD, 'background_background': 'gradient', 'background_color': '#1B80D8', 'background_color_b': '#080D15', 'background_color_stop': pct(0), 'background_color_b_stop': pct(72), 'background_gradient_type': 'radial', 'background_gradient_position': 'center left'})
page.append(SEC([
    C([C([TAG('TESTIMONIOS', 'left'), H2('5,000 miembros han generado <span class="au-mark"><u>$15,000,000</u></span> y contando', align='left'), P('Dejamos que hablen nuestros más de 5,000 traders VIP', GREY, 'au-izq', 'left')], 'Título', width=px(760), width_tablet=pct(100), g=18), C([BTN('Hazte miembro', REG, 'au-sube', align='right', align_tablet='left')], 'Botón', width=px(230), width_mobile=pct(100))], 'Encabezado', '', 'row', 24, flex_justify_content='space-between', flex_align_items='flex-end', flex_wrap_tablet='wrap'),
    C([score, C([review(i) for i in range(15)], 'Carrusel de reseñas', 'au-rail', 'row', 24, flex_wrap='nowrap', _flex_size='custom', _flex_grow=1, _flex_shrink=1, width=px(782), width_mobile=pct(100))], 'Reseñas', 'au-rail-caja', 'row', 24, flex_wrap='nowrap', flex_wrap_mobile='wrap')],
    '06 · Testimonios', id='testimonios'))

# 07 Temas
topic = lambda t: H(t, 'div', **typ(20, 600, 20, m=16), _element_width='auto', _padding=box(16, 24), _padding_mobile=box(13, 18))
t1 = ['Estrategia de trading', 'Soportes y resistencias', 'Precio de entrada', 'Objetivos de precio', 'Gestión de riesgo', 'Stop loss', 'Riesgo contra beneficio', 'Tamaño de posición']
t2 = ['Disciplina emocional', 'Operar por venganza', 'Autoconocimiento', 'Plan de trading', 'Presión psicológica', 'Metas de trading', 'FOMO', 'Avaricia']
page.append(C([C([TAG('TRADING'), H2('El trading no es lo único que <span class="au-mark"><u>enseñamos</u></span>')], 'Encabezado', width=px(860), pad=box(0, 20), g=18),
    C([C([topic(t) for t in t1], 'Fila 1', 'au-cinta', 'row', 24, flex_wrap='nowrap'), C([topic(t) for t in t2], 'Fila 2', 'au-cinta al-reves', 'row', 24, flex_wrap='nowrap')], 'Temas', 'au-cintas', g=24, pad=box(6, 0))],
    '07 · Temas', 'au-glow', pad=box(128, 0), padding_mobile=box(80, 0), g=48, flex_align_items='center', html_tag='section'))

# 08 Reto
def hito(y, txt, on=False, w=115.5):
    return C([H(y, 'div', '#00101E' if on else WHITE, '', 'center', **typ(14, 600, 20), _element_width='auto', _padding=box(3, 13), _background_background='classic', _background_color=AU if on else '#131C29', _border_radius=box(20), _border_border='solid', _border_width=box(1), _border_color=AU if on else '#223044'),
              P(txt, SOFT, align='center', **typ(14, 400, 17), _margin=box(142, 0, 0))], y, 'au-hito', width=px(w), pad=box(150, 0, 0), flex_align_items='center')
nada = lambda: C([H('Nada<br>funciona', 'div', WHITE, '', 'center', **typ(14, 500, 15))], 'Texto', width=px(115), pad=box(222, 0, 0))
track = C([IMG('curva-reto.webp', '', 'au-curva'), hito('2023', '“Intenta<br>dropshipping”'), nada(), hito('2024', '“Intenta vender<br>en Amazon”'), nada(), hito('2025', '“Intenta<br>TikTok Shop”'), nada(), hito('2026', '“Trabaja<br>con Auren”', True, 80),
    C([H('Gana<br><span style="color:#35C3FF">$3,000-$5,000</span><br>al mes', 'div', WHITE, '', 'center', **typ(16, 600, 20))], 'Resultado', width=px(150), pad=box(212, 0, 0), margin=box(0, 0, 0, 158))], 'Línea del tiempo', 'au-track', 'row', 0, width=px(1184), pad=box(0, 0, 0, 100), min_height=px(410), flex_wrap='nowrap')
frame = C([track], 'Gráfica', 'au-frame', min_height=px(410), overflow='hidden', background_background='classic', background_color='#070C14', border_border='solid', border_width=box(1), border_color='#1A2535', border_radius=box(12))
page.append(C([C([C([HEAD('PREGÚNTATE', '¿Aceptarás <span class="au-mark"><u>el reto?</u></span>', '¿Cuántas veces te has dicho esto? ¿Estás listo para actuar?'), frame,
    C([BTN('Empieza a ganar hoy', REG, '', align='center'), ALUM('')], 'Botón', g=16, flex_align_items='center')], 'Contenido', width=px(1224), pad=box(0, 20), g=40)],
    'Pantalla fija', 'au-stick', pad=box(90, 0, 30), flex_align_items='center')], '08 · Reto', 'au-glow au-scrub', html_tag='section'))

# 09 Planes
feat = ['Sesiones de trading en vivo', 'Alertas de compra y venta al instante', 'Acompañamiento experto 24/7', 'Análisis de mercado de primer nivel', 'Acceso a la comunidad VIP', 'Recursos educativos de alto nivel']
LS = dict(space_between=px(16), icon_size=px(18), text_indent=px(10), **typ(16, 400, 24, m=15, p='icon_typography'))
on = lambda its: LIST([(t, 'fas fa-check-circle', 'fa-solid', '') for t in its], icon_color='#5C87B4', text_color='#E6E6E6', **LS)
off = lambda its: LIST([(t, 'far fa-circle', 'fa-regular', '') for t in its], cls='au-off', icon_color='#6E7886', text_color='#8E95A3', **LS)
def plan(t, price, lists, vip=False):
    s = dict(CARD, border_radius=box(12), border_color='#26374E' if vip else '#131C2A')
    if not vip: s['background_color'] = '#02060D'
    line = W('divider', {'color': '#1C2636', 'weight': px(1), 'gap': px(14)})
    return C([C([C([H(t, 'h3', **typ(20, 700, 28)), P(price, '#7D8797', **typ(16, 400, 24))], 'Precio', g=0), line, *lists], 'Incluye', g=16), BTN('Unirme a la comunidad', REG, full=True)], t, 'au-card au-sube' if vip else 'au-card au-sube', width=px(384), width_mobile=pct(100), pad=box(32), padding_mobile=box(26, 22), g=32, min_height=px(495), flex_justify_content='space-between', **s)
page.append(SEC([HEAD('AUREN VIP', 'Elige tu <span class="au-mark"><u>plan</u></span>', 'Acceso a Auren: una comunidad de trading que incluye:'),
    C([plan('Acceso por tiempo limitado', 'Gratis', [on(['Acceso al chat general']), off(feat)]), plan('VIP', '$150.00/mes', [on(feat)], True)], 'Planes', '', 'row', 16, flex_justify_content='center', flex_align_items='stretch', flex_wrap_mobile='wrap', flex_direction_mobile='column-reverse')], '09 · Planes', id='planes'))

# 10 Preguntas
faq = [('¿A qué hora son las sesiones en vivo?', 'Antes de la apertura: 9:00 a 9:30 a. m. (hora de Nueva York)<br>Trading en vivo: 9:30 a 10:30 a. m. y 2:00 a 4:00 p. m. (hora de Nueva York)'),
    ('¿Cuánto necesito para empezar?', 'Para vivir una experiencia de trading real, recomendamos empezar con $1,000 a $2,000. Esa cantidad te permite sentir un nivel realista de emociones y practicar estrategias con un tamaño de posición y una gestión de riesgo realistas.'),
    ('¿Puedo cancelar cuando quiera?', 'Sí, puedes cancelar tu membresía en cualquier momento. Solo entra a tu cuenta de Auren y ve a la configuración de tu membresía para administrar tu suscripción.'),
    ('No tengo mucho tiempo, ¿aun así vale la pena?', '¡Claro! Enseñamos un sistema de trading “sin emociones” pensado para generar de $3,000 a $5,000 al mes dedicando de 1 a 2 horas al día. No necesitas experiencia previa ni habilidades técnicas: solo un teléfono.'),
    ('¿Necesito experiencia para entrar?', '¡No! Llevamos a traders de no ser rentables a ser consistentes con sesiones diarias en vivo, alertas en tiempo real, recursos y comunidad.')]
acc = W('nested-accordion', {'items': [{'_id': uid(), 'item_title': q} for q, _ in faq], 'default_state': 'all_collapsed', 'max_items_expended': 'one', 'title_tag': 'h3', 'accordion_item_title_position_horizontal': 'stretch', 'accordion_item_title_icon_position': 'end',
    'accordion_item_title_icon': ico('fas fa-chevron-right'), 'accordion_item_title_icon_active': ico('fas fa-chevron-down'), 'accordion_item_title_space_between': px(16), 'accordion_item_title_distance_from_content': px(0), 'icon_size': px(14),
    'normal_title_color': WHITE, 'hover_title_color': WHITE, 'active_title_color': AU, 'normal_icon_color': WHITE, 'hover_icon_color': AU, 'active_icon_color': AU, 'accordion_padding': box(32), 'accordion_padding_mobile': box(22, 20), **typ(20, 600, 28, m=17, lhm=24, p='title_typography')}, 'au-faq au-sube')
acc['elements'] = [C([P(a, SOFT, **typ(18, 400, 28, m=16, lhm=25))], q, pad=box(0, 32, 32), padding_mobile=box(0, 20, 22)) for q, a in faq]
for e in acc['elements']: e['isInner'] = True; e['isLocked'] = True
page.append(SEC([HEAD('PREGUNTAS FRECUENTES', '¿Tienes <span class="au-mark"><u>preguntas?</u></span>', 'Encuentra respuesta a todas tus dudas'),
    C([acc, C([C([H('¿Todavía tienes dudas?', 'h3', **typ(24, 600, 32, -.5, m=20)), P('Estamos disponibles 24/7', SOFT, **typ(16, 400, 24))], 'Texto', g=6, width={'unit': '%', 'size': 55, 'sizes': []}, width_mobile=pct(100)), C([BTN('Unirme a la comunidad', COM, align='right')], 'Botón', width=px(250), width_mobile=pct(100))], 'Más dudas', 'au-sube', 'row', 16, pad=box(32), padding_mobile=box(24, 20), flex_justify_content='space-between', flex_align_items='center', flex_wrap_mobile='wrap', background_background='classic', background_color='#101723', border_radius=box(12))], 'Preguntas', width=px(720), width_mobile=pct(100), g=16, _flex_align_self='center')], '10 · Preguntas frecuentes', id='preguntas'))

# 11 Fundador
page.append(SEC([C([C([TAG('SOBRE MÍ', 'left'), H2('Auren FX', align='left'),
    P('<p>Trader profesional e inversionista con más de una década de experiencia, especializado en tomar decisiones calculadas.</p><p><br></p><p>Su enfoque es simplificar el trading, practicar la paciencia y transmitir control emocional en cada operación.</p><p><br></p><p>Con un historial de ayudar a miles de traders a ser rentables, aprender day trading y dedicarse a ello de tiempo completo, comparte lo más valioso de su amplia experiencia.</p>', SOFT, 'au-izq', 'left', **typ(20, 400, 32, m=17, lhm=27), _margin=box(16, 0)), BTN('Unirme a la comunidad', COM, 'au-sube', align='left')], 'Texto', width=px(584), width_tablet=pct(100), g=12),
    C([IMG('auren-emblema.webp', 'Emblema de Auren', 'au-zoom au-flota', w=pct(100))], 'Emblema', width=px(560), width_mobile=pct(100))], 'Fundador', '', 'row', 24, flex_justify_content='space-between', flex_align_items='center', flex_wrap_tablet='wrap')], '11 · Fundador', id='fundador'))

# 12 Reseñas en video
vids = [('Anónimo', 3), ('Christian', 4), ('Tracy', 6), ('Alex', 2), ('Anónimo', 1)]
def vid(i, n, m):
    v = W('video', {'video_type': 'hosted', 'hosted_url': {'url': M[f'testimonio-{i}.mp4']['url'], 'id': M[f'testimonio-{i}.mp4']['id']}, 'controls': 'yes', 'show_image_overlay': 'yes', 'image_overlay': img(f'testimonio-{i}.webp'), 'image_overlay_size': 'full', 'show_play_icon': 'yes', 'play_icon': ico('fas fa-play'), 'play_icon_color': WHITE, 'play_icon_size': px(30), 'aspect_ratio': '916'})
    return C([v, C([C([IMG({1: 'avatar-0', 2: 'avatar-5', 3: 'avatar-1', 4: 'avatar-3', 5: 'avatar-2'}[i] + '.webp', '', w=25, image_border_radius=box(50, unit='%'), _element_width='auto'), H(n, 'div', **typ(14, 500, 20), _element_width='auto')], 'Nombre', '', 'row', 10, width=px(130), flex_align_items='center'), P(f'Se unió hace {m} mes' + ('es' if m > 1 else ''), '#7D8797', align='right', **typ(13, 400, 18), _element_width='auto')], 'Alumno', '', 'row', 8, flex_justify_content='space-between', flex_align_items='center', flex_wrap='nowrap')],
        f'Video {i}', 'au-video', width=px(360), width_mobile=pct(100), pad=box(16), g=16, **dict(CARD, background_color='#0B1119', border_color='#1B2635', border_radius=box(12)))
page.append(SEC([HEAD('RESEÑAS', 'El círculo de <span class="au-mark"><u>ganadores</u></span>', 'No nos creas a nosotros, escúchalo de ellos'),
    C([C([vid(i + 1, n, m) for i, (n, m) in enumerate(vids)], 'Carrusel de videos', 'au-cover', 'row', 16, flex_wrap='nowrap')], 'Videos', 'au-cover-caja', width=pct(100), position='relative'),
    C([BTN('Empieza a ganar hoy', REG, align='center'), ALUM('')], 'Botón', g=16, flex_align_items='center')], '12 · Reseñas en video', id='resenas'))

# 13 Cierre
page.append(C([C([C([H2('Te reto a<br>aceptar el <span class="au-mark"><u>desafío</u></span>', 'au-sube'), P('Sigues en el trading porque crees exactamente lo mismo que nosotros: el trading puede funcionar. Te vamos a guiar en tu camino y a ayudarte a encontrar tu ventaja. <span class="au-w">Toma el control de tu futuro.</span>', align='center'), BTN('Unirme a la comunidad', COM, align='center', align_mobile='center', _margin=box(16, 0, 0))], 'Texto', width=px(780), pad=box(0, 24), g=14, flex_align_items='center')],
    'Recuadro', 'au-cta', width=px(938), width_tablet=pct(94), pad=box(80, 0), padding_mobile=box(64, 0), flex_align_items='center', background_background='gradient', background_color='#0A2A50', background_color_b='#030A14', background_gradient_type='radial', background_gradient_position='top center', background_color_stop=pct(0), background_color_b_stop=pct(85), border_border='solid', border_width=box(1), border_color=AU, border_radius=box(12))],
    '13 · Cierre', pad=box(8, 0, 128), padding_mobile=box(8, 0, 80), flex_align_items='center', html_tag='section'))

# 14 Pie
ql = LIST([('Comunidad', '', '', COM), ('Reseñas', '', '', '#resenas'), ('Planes', '', '', '#planes'), ('Fundador', '', '', '#fundador')], space_between=px(24), text_color='#E6E6E6', text_color_hover=AU, **typ(20, 400, 30, m=18, p='icon_typography'))
mail = W('html', {'html': '<form class="au-mail"><input type="email" aria-label="Correo electrónico" placeholder="Escribe tu correo" required><button type="submit">Suscribirme &nbsp;→</button><output></output></form>'})
soc = W('social-icons', {'social_icon_list': [{'_id': uid(), 'social_icon': ico('fab fa-' + n, 'fa-brands'), 'link': link('#')} for n in ('tiktok', 'instagram', 'x-twitter', 'youtube')], 'align': 'right', 'align_mobile': 'center', 'icon_color': 'custom', 'icon_primary_color': 'rgba(0,0,0,0)', 'icon_secondary_color': WHITE, 'hover_secondary_color': AU, 'icon_size': px(20), 'icon_padding': {'unit': 'em', 'size': 0, 'sizes': []}, 'icon_spacing': px(16)})
page.append(C([C([
    C([C([IMG('auren-logo.png', 'Auren FX', w=210, align='left'), P('Llevamos a traders de no ser rentables a ser consistentes con sesiones diarias en vivo, alertas en tiempo real, recursos y comunidad', SOFT, **typ(20, 400, 32, m=17, lhm=27))], 'Marca', width=px(390), width_mobile=pct(100), g=26),
       C([P('Enlaces rápidos', '#7D8797', **typ(16, 400, 24)), ql], 'Enlaces', width=px(170), width_mobile=pct(100), g=20),
       C([H('Recibe recursos gratis', 'h3', **typ(24, 700, 28, -.5)), mail, P('Al enviar tu correo aceptas recibir el boletín mensual de Auren.', SOFT, **typ(14, 400, 20))], 'Boletín', width=px(380), width_mobile=pct(100), g=20, pad=box(26, 24), background_background='classic', background_color='#101723', border_border='solid', border_width=box(1), border_color='#1A2535', border_radius=box(8))], 'Columnas', '', 'row', 40, flex_justify_content='space-between', flex_wrap='wrap'),
    C([W('divider', {'color': '#141D2B', 'weight': px(1), 'gap': px(0)}), C([P('2026 Auren FX. Todos los derechos reservados.', SOFT, align='left', align_mobile='center', **typ(16, 400, 24, m=14), _element_width='initial', _element_custom_width=pct(60), _element_width_mobile='inherit'), W('social-icons', soc['settings'] | {'_element_width': 'auto', '_element_width_mobile': 'inherit'})], 'Derechos', '', 'row', 16, flex_justify_content='space-between', flex_align_items='center', flex_wrap_mobile='wrap')], 'Final', g=24)],
    'Contenido', width=px(1160), pad=box(0, 20), g=48),
    H('Auren FX', 'div', WHITE, 'au-gigante', 'center', **typ(250, 700, 220, -11, m=70))], '14 · Pie de página', '', pad=box(0, 0, 0), g=40, flex_align_items='center', html_tag='footer'))

json.dump(page, open(sys.argv[2], 'w'), ensure_ascii=False, separators=(',', ':'))
print('secciones', len(page), 'elementos', _n[0])
