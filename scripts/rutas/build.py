#!/usr/bin/env python3
"""Genera las páginas de Primeros Pasos e Inversiones como plantillas nativas de Elementor (JSON).
Uso: python3 build.py      Lee media.json y escribe wordpress/auren-rutas/plantillas/*.json"""
import json, hashlib, pathlib
A = pathlib.Path(__file__).parent; OUT = A / '../../wordpress/auren-rutas/plantillas'
M = json.loads((A / 'media.json').read_text()); _n = [0, '']

def uid(): _n[0] += 1; return hashlib.md5(f'ruta-{_n[1]}-{_n[0]}'.encode()).hexdigest()[:7]
def cero(): return {'unit': 'px', 'top': '0', 'right': '0', 'bottom': '0', 'left': '0', 'isLinked': True}
def rel(a, b): return {'unit': 'px', 'top': str(a), 'right': '0', 'bottom': str(b), 'left': '0', 'isLinked': False}
def C(kids, title, cls='', dir='column', **s):
    for k in kids:
        if k['elType'] == 'container': k['isInner'] = True
    return {'id': uid(), 'elType': 'container', 'isInner': False, 'elements': kids, 'settings': {'container_type': 'flex', 'content_width': 'full', 'flex_direction': dir, 'flex_gap': {'unit': 'px', 'size': 0, 'column': '0', 'row': '0', 'isLinked': True}, 'padding': cero(), '_title': title, 'css_classes': cls, **s}}
def W(kind, s, cls=''): return {'id': uid(), 'elType': 'widget', 'widgetType': kind, 'isInner': False, 'elements': [], 'settings': {**s, **({'_css_classes': cls} if cls else {})}}
def H(t, tag='h2', cls=''): return W('heading', {'title': t, 'header_size': tag}, cls)
def P(t, cls=''): return W('text-editor', {'editor': t if t.startswith('<') else f'<p>{t}</p>'}, cls)
def BTN(t, u, cls='au-b1'): return W('button', {'text': t, 'link': {'url': u, 'is_external': '', 'nofollow': '', 'custom_attributes': ''}}, cls)
def SC(t): return W('shortcode', {'shortcode': f'[{t}]'})
def ACC(*qa): return W('accordion', {'tabs': [{'_id': uid(), 'tab_title': q, 'tab_content': f'<p>{a}</p>'} for q, a in qa], 'title_html_tag': 'h3', 'faq_schema': 'yes', 'selected_icon': {'value': 'fas fa-plus', 'library': 'fa-solid'}, 'selected_active_icon': {'value': 'fas fa-minus', 'library': 'fa-solid'}}, 'au-faq__a')

def hero(r, h1, sub, video, espera, *btn):
    m = M[f'{r}.webp']
    return C([C([H(h1, 'h1', 'au-h1'), P(sub, 'au-sub'),
        C([W('video', {'video_type': 'youtube', 'youtube_url': '', 'yt_privacy': 'yes', 'play_on_mobile': 'yes', 'rel': '', 'show_image_overlay': 'yes', 'image_overlay': {'id': m['id'], 'url': m['url']}, 'image_overlay_size': 'full', 'show_play_icon': 'yes', 'lazy_load': 'yes', 'aspect_ratio': '169', '_title': 'Video: ' + video}, 'au-vsl__v'),
           P(espera, 'au-vsl__e')], 'Recuadro del video', 'au-vsl', background_background='classic', background_image={'id': m['id'], 'url': m['url']}, background_position='center center', background_size='cover')]
        + ([C(list(btn), 'Botones', 'au-acciones', 'row')] if btn else []), 'Contenido', 'au-ancho')], 'Portada con video', 'au au-hero e-no-lazyload', padding=rel(56, 24), padding_mobile=rel(30, 8))
def sec(title, kids, cls='', dir='column'): return C([C(kids, 'Contenido', 'au-ancho ' + cls, dir)], title, 'au au-sec e-no-lazyload')
def paso(t, d, *mas): return C([H(t, 'h3'), P(d), *mas], t, 'au-guia__p')
def guia(title, intro, pasos, *lado): return sec(title, [C([H(title), P(intro), *lado], 'Introducción', 'au-guia__i'), C(pasos, 'Pasos', 'au-guia__l')], 'au-guia', 'row')
def cab(t, d): return C([H(t), P(d)], 'Encabezado', 'au-cab')
def faq(*qa): return sec('Preguntas frecuentes', [H('Preguntas frecuentes'), ACC(*qa)], 'au-faq')
RIESGO = 'Operar implica riesgo y puedes perder todo tu dinero. Auren es una academia: no recibe depósitos, no maneja tu cuenta y no promete ganancias.'
def cierre(h, d, *btn, riesgo=RIESGO): return sec('Siguiente paso', [C([H(h), P(d), C(list(btn), 'Botones', 'au-acciones', 'row')], 'Llamado', 'au-cierre'), P(riesgo, 'au-riesgo')])

def primeros(): return dict(titulo='Primeros Pasos', seo='Primeros pasos en Auren FX', desc='Tu ruta para empezar en Auren: mira el curso cero, elige tu camino, abre tu cuenta y deja listas tus herramientas.', elements=[
    hero('primeros-pasos', 'Tus primeros pasos en Auren', 'Son cinco. Hazlos en orden y a tu ritmo: tu avance se guarda solo.', 'Bienvenida a Auren', 'El video de bienvenida estará aquí muy pronto. Tus cinco pasos ya están listos abajo.'),
    sec('Tu ruta', [W('auren_pasos', {})], 'au-ruta5'),
    faq(('¿Tengo que depositar dinero para empezar?', 'No. Puedes ver el curso cero, preparar tus herramientas y practicar en una cuenta demo sin depositar nada.'),
        ('¿Qué son los Credits?', 'Son los puntos de Auren. Los ganas por aprender y participar, y te ayudan a subir de nivel. No son dinero y no se dan por depositar.'),
        ('¿Puedo cambiar de camino después?', 'Sí. Regresa al paso 2 y elige otro. Lo que ya terminaste se conserva.'))])

def deposito(): return dict(titulo='Tu Primer Depósito', seo='Cómo hacer tu primer depósito en un bróker', desc='Guía paso a paso para hacer tu primer depósito en el bróker: verificación, método de pago, monto y cómo confirmar que llegó.', elements=[
    hero('deposito', 'Haz tu primer depósito sin perderte', 'Mira el video y sigue la guía de abajo. El dinero va directo a tu cuenta en el bróker, a tu nombre.', 'Cómo hacer tu primer depósito', 'El video estará aquí muy pronto. La guía completa ya está abajo.', BTN('Abrir mi cuenta en {broker}', '/ir/broker/'), BTN('Ver mis primeros pasos', '/primeros-pasos/', 'au-b2')),
    sec('Por dónde pasa tu dinero', [cab('Tu dinero nunca pasa por Auren', 'Este es el recorrido completo. Si alguien te pide depositar en otro lado, no lo hagas.'),
        C([C([H('Tu banco', 'h3'), P('Transferencia, tarjeta u otro método a tu nombre.')], 'Tu banco', 'au-via__p'), C([H('Tu cuenta en el bróker', 'h3'), P('Aquí llega el depósito y desde aquí se retira.')], 'Bróker', 'au-via__p'), C([H('MetaTrader', 'h3'), P('Aquí ves tu saldo y operas. No se deposita desde aquí.')], 'MetaTrader', 'au-via__p')], 'Recorrido', 'au-via', 'row')]),
    guia('La guía, paso a paso', 'Los nombres de los botones cambian un poco según el bróker, pero el orden es el mismo.', [
        paso('Entra a tu cuenta del bróker', 'Escribe tú la dirección en el navegador. No entres desde enlaces que te lleguen por mensaje.'),
        paso('Verifica tu identidad', 'Sube tu identificación y un comprobante de domicilio. Hazlo antes de depositar: sin verificación, después no podrás retirar.'),
        paso('Busca la opción Depositar', 'Suele estar en el menú principal o en la sección de fondos. Elige la cuenta donde quieres el dinero.'),
        paso('Elige cómo pagar', 'Usa un método que esté a tu nombre. Antes de aceptar, revisa la comisión, el tipo de cambio y cuánto tarda.'),
        paso('Escribe el monto', 'Empieza con una cantidad que puedas perder sin afectar tus gastos. No uses dinero prestado.'),
        paso('Confirma y guarda tu comprobante', 'Toma captura del número de operación. Te servirá si necesitas pedir ayuda al bróker.'),
        paso('Revisa que tu saldo aparezca', 'Entra a MetaTrader con tu cuenta real y revisa tu saldo. Si tarda más de lo indicado, escribe al soporte del bróker.')], SC('auren_revision')),
    faq(('¿Cuál es el depósito mínimo?', 'Lo define cada bróker y puede cambiar según el tipo de cuenta. Lo verás antes de confirmar.'),
        ('¿Puedo depositar desde la cuenta de otra persona?', 'No lo hagas. La mayoría de los brókers rechaza pagos de terceros y puede bloquear el retiro.'),
        ('¿Auren puede hacer el depósito por mí?', 'No. Nadie de Auren te va a pedir tu contraseña ni dinero para depositarlo por ti.'),
        ('¿Cómo retiro después?', 'Desde la misma sección de fondos del bróker. Normalmente el dinero regresa por el mismo método con el que depositaste.')),
    cierre('¿Ya quedó tu depósito?', 'Ahora deja listas tus herramientas en el teléfono y en la computadora.', BTN('Preparar mis herramientas', '/empieza-a-operar/'))])

def operar(): return dict(titulo='Empieza a Operar', seo='Instala MetaTrader 5 y TradingView paso a paso', desc='Deja listo tu entorno para operar: instala MetaTrader 5 en iPhone, Android, Windows o Mac y crea tu cuenta de TradingView.', elements=[
    hero('operar', 'Deja todo listo para operar', 'Instala MetaTrader, crea tu cuenta de TradingView y comprueba que funcionan. Aquí solo preparamos tu equipo.', 'Cómo preparar tus herramientas', 'El video estará aquí muy pronto. Las instrucciones ya están abajo.'),
    sec('Instala MetaTrader 5', [C([H('Instala MetaTrader 5'), P('Es la app donde se abren y se cierran las operaciones. Es gratis. Instálala en tu teléfono y también en tu computadora.'), P('Si tu bróker trabaja con MetaTrader 4, los pasos son casi iguales.', 'au-nota')], 'Introducción', 'au-guia__i'), C([SC('auren_equipos')], 'Instrucciones por equipo', 'au-equipos')], 'au-guia', 'row'),
    guia('Crea tu cuenta de TradingView', 'Aquí ves las gráficas con más comodidad. El plan gratuito alcanza para empezar.', [
        paso('Crea tu cuenta gratis', 'Entra a TradingView y regístrate con tu correo. No necesitas pagar un plan ni poner tarjeta.', BTN('Abrir TradingView', 'https://es.tradingview.com/', 'au-b2')),
        paso('Ponla en español y en tu hora', 'Cambia el idioma en el menú de tu perfil. La zona horaria está en la parte de abajo de la gráfica.'),
        paso('Instala la app en tu teléfono', 'Entra con la misma cuenta. Lo que guardes en la computadora aparecerá también en tu celular.'),
        paso('Activa la verificación en dos pasos', 'Está en la configuración de seguridad de tu cuenta. Evita que alguien más entre.')]),
    sec('Comprueba que todo funciona', [cab('Tu entorno está listo cuando…', 'Revísalo primero con una cuenta demo, que usa dinero de práctica.'),
        P('<ul class="au-listo"><li>Ves tu número de cuenta y tu saldo en MetaTrader, en el teléfono y en la computadora.</li><li>Los precios se mueven. Si no, revisa el servidor y tu internet.</li><li>Abres una gráfica en TradingView y tu zona horaria es la correcta.</li><li>Guardaste tus contraseñas en un lugar seguro.</li></ul>')]),
    faq(('¿Necesito los dos programas?', 'Te conviene. MetaTrader ejecuta las operaciones y TradingView sirve para analizar con más comodidad.'),
        ('¿Puedo usar solo el celular?', 'Sí. La computadora ayuda a ver mejor las gráficas, pero no es obligatoria.'),
        ('MetaTrader dice “cuenta no válida”. ¿Qué hago?', 'Casi siempre es el servidor. Copia el nombre exacto que te mandó tu bróker y vuelve a escribir la contraseña.')),
    cierre('¿Ya quedaron tus herramientas?', 'Márcalo en tus primeros pasos y sigue con tu ruta.', BTN('Marcar mi avance', '/primeros-pasos/'))])

def copia(): return dict(titulo='Dinero en Automático', seo='Copy trading: qué es y cómo conectarte paso a paso', desc='Entiende cómo funciona el copy trading, prueba el simulador y sigue la guía para conectar tu cuenta a una estrategia con límites claros.', elements=[
    hero('copia', 'Dinero en automático con copy trading', 'Tu cuenta repite las operaciones de otro trader. Tú decides cuánto dinero usar y cuándo parar.', 'Cómo funciona el copy trading', 'El video estará aquí muy pronto. Mientras, prueba el simulador de abajo.', BTN('Conectar mi cuenta', '/ir/copy/'), BTN('Cómo funciona', '#simulador', 'au-b2')),
    C([C([cab('Si la estrategia pierde, tú también', 'Mueve los controles y mira qué le pasa a tu cuenta. Automático no significa seguro.'), SC('auren_copia')], 'Contenido', 'au-ancho')], 'Simulador', 'au au-sec e-no-lazyload', _element_id='simulador'),
    guia('Conéctate en seis pasos', 'Funciona parecido en casi todos los brókers que ofrecen copy trading.', [
        paso('Abre y verifica tu cuenta', 'La cuenta va a tu nombre. Nadie más debe tener tu contraseña.'),
        paso('Entra a la sección de copy trading', 'Puede llamarse Copy Trading, Social Trading o tener una app aparte.'),
        paso('Revisa la estrategia', 'Mira la caída máxima, cuánto tiempo lleva activa y cuánto cobra. Una ganancia alta en pocas semanas dice muy poco.'),
        paso('Decide cuánto usar', 'Asigna solo una parte de tu dinero. La copia se ajusta al tamaño de tu cuenta.'),
        paso('Pon tu límite de pérdida', 'Es el punto donde la copia se detiene. Configúralo antes de empezar.'),
        paso('Activa la copia y revísala', 'Entra al menos una vez por semana. Puedes pausar o desconectarte cuando quieras.')]),
    faq(('¿Auren maneja mi dinero?', 'No. El dinero está en tu cuenta del bróker. Solo tú puedes depositar y retirar.'),
        ('¿Cuánto cuesta?', 'Depende de la estrategia. Lo común es una comisión sobre las ganancias. Revísala antes de conectarte.'),
        ('¿Puedo perder todo?', 'Sí, sobre todo si no pones un límite de pérdida. El límite tampoco es exacto cuando el mercado se mueve muy rápido.'),
        ('¿Qué pasa si me desconecto con operaciones abiertas?', 'Según la plataforma, se cierran al precio del momento o quedan en tu cuenta. Revísalo antes de confirmar.')),
    cierre('Entiende lo que estás copiando', 'Con las bases claras eliges mejor una estrategia y sabes cuándo salirte.', BTN('Ver el curso cero', '/ir/curso/'), BTN('Conectar mi cuenta', '/ir/copy/', 'au-b2'))])

def algoritmos():
    campo = lambda i, l, t='text', w='100', **k: {'_id': uid(), 'custom_id': i, 'field_type': t, 'field_label': l, 'required': 'true', 'width': w, 'width_mobile': '100', **k}
    form = W('form', {'form_name': 'Automatizar estrategia', 'form_fields': [campo('nombre', 'Tu nombre', w='50'), campo('correo', 'Tu correo', 'email', '50'),
        campo('plataforma', '¿Dónde operas?', 'select', '50', field_options='MetaTrader 5\nMetaTrader 4\nTradingView\nOtra'), campo('reglas', '¿Tienes tus reglas por escrito?', 'select', '50', field_options='Sí, completas\nMás o menos\nTodavía no'),
        campo('estrategia', 'Cuéntanos cómo operas', 'textarea', rows=5, placeholder='Cuándo entras, cuándo sales y cuánto arriesgas. No necesitas dar todos los detalles.')],
        'field_background_color': '#041238', 'field_text_color': '#F2F7FF', 'field_border_color': '#2B4A80', 'field_border_width': cero() | {k: '1' for k in ('top', 'right', 'bottom', 'left')}, 'field_border_radius': cero() | {k: '13' for k in ('top', 'right', 'bottom', 'left')}, 'button_text': 'Enviar mi estrategia', 'button_width': '100', 'show_labels': 'true', 'mark_required': '', 'submit_actions': ['save-to-database', 'email'], 'email_to': 'soporte@aurenfx.com', 'email_subject': 'Nueva estrategia para automatizar', 'email_content': '[all-fields]', 'email_from_name': 'Auren FX', 'email_reply_to': 'correo',
        'custom_messages': 'yes', 'success_message': 'Recibimos tu estrategia. Te responderemos por correo.', 'error_message': 'No se pudo enviar. Intenta otra vez o escribe a soporte@aurenfx.com.', 'required_field_message': 'Falta este dato.', 'invalid_message': 'Revisa este dato.'}, 'au-form')
    return dict(titulo='Algoritmos (EA’s)', seo='Automatiza tu estrategia de trading con un algoritmo', desc='Convertimos las reglas de tu estrategia en un algoritmo (EA) para MetaTrader. Mira cómo funciona el proceso y cuéntanos cómo operas.', elements=[
    hero('algoritmos', 'Tu estrategia, convertida en algoritmo', 'Tú ya sabes cómo operas. Lo escribimos en reglas exactas para que un programa las ejecute por ti.', 'Cómo automatizamos una estrategia', 'El video estará aquí muy pronto. Mientras, mira el ejemplo de abajo.', BTN('Contar mi estrategia', '#cuentanos'), BTN('Ver un ejemplo', '#ejemplo', 'au-b2')),
    C([C([cab('Un algoritmo no adivina, obedece', 'Lo que tú haces por experiencia, el programa lo necesita escrito. Elige una parte y mira la diferencia.'), SC('auren_reglas')], 'Contenido', 'au-ancho')], 'Ejemplo', 'au au-sec e-no-lazyload', _element_id='ejemplo'),
    guia('Así lo trabajamos', 'Cada etapa se revisa contigo antes de pasar a la siguiente.', [
        paso('Nos explicas cómo operas', 'Revisamos tus entradas, tus salidas y tu manejo de riesgo con ejemplos reales.'),
        paso('Escribimos las reglas', 'Quedan en un documento que tú apruebas. Si algo depende de “sentirlo”, lo definimos o lo dejamos fuera.'),
        paso('Programamos el algoritmo', 'En MetaTrader se llama Expert Advisor o EA. Corre en tu propia cuenta.'),
        paso('Lo probamos con datos pasados', 'Vemos cómo se habría comportado, incluida su peor racha. No garantiza lo que hará después.'),
        paso('Lo corremos en demo', 'Trabaja con precios reales y dinero de práctica antes de que decidas usarlo.')]),
    C([C([C([H('Cuéntanos tu estrategia'), P('Con esto sabemos si se puede automatizar y qué falta definir. Tu información solo la ve el equipo de Auren.')], 'Introducción', 'au-guia__i'), C([form], 'Formulario', 'au-caja')], 'Contenido', 'au-ancho au-guia', 'row')], 'Formulario', 'au au-sec e-no-lazyload', _element_id='cuentanos'),
    faq(('¿Cualquier estrategia se puede automatizar?', 'No. Se puede cuando las decisiones siguen reglas claras. Si depende mucho de interpretar noticias o de tu intuición, primero hay que definirla.'),
        ('¿De quién es el algoritmo?', 'Se acuerda por escrito antes de empezar, junto con el precio y los tiempos.'),
        ('¿Tengo que dejar mi computadora prendida?', 'No siempre. Se puede usar un servidor que mantiene MetaTrader abierto todo el día.'),
        ('¿Un algoritmo gana más que yo?', 'No necesariamente. Quita el cansancio y las emociones, pero si la estrategia no funciona, también la ejecuta.')),
    C([C([P(RIESGO, 'au-riesgo')], 'Contenido', 'au-ancho')], 'Aviso de riesgo', 'au au-sec au-sec--fin e-no-lazyload')])

def senales(): return dict(titulo='Canal de Señales', seo='Canal de señales dentro de la app de Auren', desc='Las señales de Auren llegarán a la app con entrada, límite de pérdida, objetivo y la razón de cada una. Entra a la lista para enterarte.', elements=[
    hero('senales', 'Las señales, dentro de la app de Auren', 'Sin grupos de Telegram ni mensajes perdidos. Te llegará un aviso con todo lo que necesitas para decidir.', 'Así funcionará el canal de señales', 'Estamos construyendo el canal. Aquí verás cómo funciona.', BTN('Entrar a la lista', '#lista')),
    C([C([SC('auren_senal')], 'Contenido', 'au-ancho')], 'Ejemplo de señal', 'au au-sec e-no-lazyload', _element_id='lista'),
    guia('Qué hacer cuando llegue una', 'Una señal es una idea con reglas. La decisión siempre es tuya.', [
        paso('Léela completa', 'Revisa la entrada, el límite de pérdida y la razón. Si no la entiendes, no la tomes.'),
        paso('Compara el precio actual', 'Si ya se alejó mucho de la entrada, déjala pasar. Llegará otra.'),
        paso('Calcula tu tamaño', 'Ajusta la operación a tu cuenta para arriesgar solo una parte pequeña.'),
        paso('Coloca el límite de pérdida', 'Ponlo al abrir la operación y no lo alejes si el precio va en tu contra.')]),
    faq(('¿Cuándo estará disponible?', 'Todavía no tenemos fecha. Si entras a la lista, te avisaremos dentro de Auren.'),
        ('¿Habrá canal de Telegram?', 'No. Si alguien te vende señales de Auren por Telegram o WhatsApp, no somos nosotros.'),
        ('¿Las señales aseguran ganancias?', 'No. Habrá señales que pierdan. Por eso todas llevan límite de pérdida.')),
    cierre('Mientras tanto, aprende a leer una señal', 'En el curso cero ves las bases para entender cada dato.', BTN('Ver el curso cero', '/ir/curso/'))])

def fondeo(): return dict(titulo='Cuentas de Fondeo', seo='Cuentas de fondeo: cómo funcionan y cómo prepararte', desc='Qué es una cuenta de fondeo, cómo son las fases de evaluación y cuántas pérdidas aguantas según tu riesgo. Con simulador y guía.', elements=[
    hero('fondeo', 'Opera con el capital de una empresa de fondeo', 'Pagas una evaluación, demuestras que sabes cuidar el riesgo y, si la pasas, recibes una parte de lo que generes.', 'Cómo funcionan las cuentas de fondeo', 'El video estará aquí muy pronto. Mientras, prueba el simulador de abajo.', BTN('Ver {fondeo}', '/ir/fondeo/'), BTN('Probar el simulador', '#simulador', 'au-b2')),
    C([C([cab('¿Cuánto aguanta tu cuenta una mala racha?', 'Mueve tu riesgo y mira cuántas pérdidas seguidas aguantas antes de quedar fuera.'), SC('auren_fondeo')], 'Contenido', 'au-ancho')], 'Simulador', 'au au-sec e-no-lazyload', _element_id='simulador'),
    sec('El camino', [cab('De la evaluación al primer retiro', 'Así es una evaluación común de dos fases. Cada empresa tiene sus propias reglas.'),
        C([C([H('Fase 1', 'h3'), P('Llegas a una meta de ganancia sin pasarte de los límites de pérdida.')], 'Fase 1', 'au-fase'), C([H('Fase 2', 'h3'), P('Lo repites con una meta más baja para confirmar que no fue suerte.')], 'Fase 2', 'au-fase'), C([H('Cuenta fondeada', 'h3'), P('Ya no hay meta, pero los límites siguen. Si los rompes, pierdes la cuenta.')], 'Cuenta fondeada', 'au-fase'), C([H('Retiro', 'h3'), P('Pides tu parte de las ganancias en las fechas que marca la empresa.')], 'Retiro', 'au-fase')], 'Fases', 'au-fases', 'row')]),
    guia('Antes de pagar una evaluación', 'La mayoría de las personas no la pasa. Prepárate primero y pierdes menos.', [
        paso('Practica con las mismas reglas', 'Usa una cuenta demo del mismo tamaño y respeta los límites durante un mes.'),
        paso('Lee las reglas completas', 'Busca cómo calculan la pérdida diaria, si permiten operar en noticias y qué está prohibido.'),
        paso('Elige el tamaño que puedas pagar', 'La cuota puede perderse. No la pagues con dinero que necesitas.'),
        paso('Escribe tu plan', 'Define cuánto arriesgas por operación y con cuánto te detienes en el día.'),
        paso('Compra solo en el sitio oficial', 'Revisa la dirección y desconfía de quien te ofrezca pasar la prueba por ti.')]),
    faq(('¿El dinero de la cuenta es mío?', 'No. Es capital de la empresa, y muchas trabajan con cuentas simuladas. Lo que puedes cobrar es tu parte según su contrato.'),
        ('¿Me regresan la cuota?', 'Algunas empresas la devuelven con tu primer retiro. Confírmalo en sus condiciones antes de pagar.'),
        ('¿Puedo intentarlo otra vez si fallo?', 'Sí, pero normalmente pagas de nuevo. Algunas ofrecen descuento para reintentar.'),
        ('¿Es para principiantes?', 'No como primer paso. Primero aprende las bases y practica en demo.')),
    cierre('Primero aprende a cuidar el riesgo', 'Es lo que decide si pasas una evaluación o no.', BTN('Ver los cursos', '/courses/'), BTN('Ver mis primeros pasos', '/primeros-pasos/', 'au-b2'),
        riesgo='La cuota de una evaluación puede perderse completa. Auren es una academia: no vende evaluaciones, no garantiza que las pases y no promete ganancias.')])

OUT.mkdir(exist_ok=True)
for r, f in {'primeros-pasos': primeros, 'deposito': deposito, 'operar': operar, 'copia': copia, 'algoritmos': algoritmos, 'senales': senales, 'fondeo': fondeo}.items():
    _n[:] = [0, r]; d = f(); d['poster'] = M[f'{r}.webp']['id']
    assert len(d['seo']) <= 60 and len(d['desc']) <= 155, (r, len(d['seo']), len(d['desc']))
    (OUT / f'{r}.json').write_text(json.dumps(d, ensure_ascii=False)); print(r, len(d['elements']))
