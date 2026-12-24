<?php
defined('ABSPATH') || exit;
/** Interactive pieces, placed in Elementor with a shortcode: [auren_equipos] [auren_copia] [auren_reglas] [auren_senal] [auren_fondeo] [auren_revision] */
function auren_rutas_slider($id,$label,$min,$max,$step,$value) {
    return sprintf('<label class="au-rango"><span>%s<output data-o="%s"></output></span><input type="range" data-i="%s" min="%s" max="%s" step="%s" value="%s"></label>',esc_html($label),$id,$id,$min,$max,$step,$value);
}
function auren_rutas_tabs($name,$tabs) {
    $o='<div class="au-tabs" data-tabs><div class="au-tabs__lista" role="tablist" aria-label="'.esc_attr($name).'">'; $n=0; $p='';
    foreach($tabs as $id=>$t){ $on=$n++===0;
        $o.=sprintf('<button type="button" role="tab" id="t-%1$s" aria-controls="p-%1$s" aria-selected="%2$s" tabindex="%3$s">%4$s</button>',$id,$on ? 'true' : 'false',$on ? '0' : '-1',esc_html($t[0]));
        $p.=sprintf('<div role="tabpanel" id="p-%1$s" aria-labelledby="t-%1$s"%2$s>%3$s</div>',$id,$on ? '' : ' hidden',$t[1]); }
    return $o.'</div>'.$p.'</div>';
}
add_shortcode('auren_equipos',static function() {
    $li=static fn($a)=>'<ol class="au-lista"><li>'.implode('</li><li>',$a).'</li></ol>';
    $b=static fn($t,$u)=>'<a class="au-boton au-boton--fuerte" href="'.esc_url($u).'" target="_blank" rel="noopener">'.esc_html($t).auren_rutas_icon('flecha').'</a>';
    $login='Escribe tu número de cuenta y tu contraseña. Tu bróker te los manda por correo cuando abres la cuenta.';
    return auren_rutas_tabs('Elige tu equipo',array(
        'iphone'=>array('iPhone',$li(array('Descarga <b>MetaTrader 5</b> desde la App Store. El desarrollador debe ser <b>MetaQuotes</b>.','Abre la app, entra a <b>Ajustes</b> y toca <b>Nueva cuenta</b>.','Busca el nombre de tu bróker y elige el servidor que te indicó.',$login)).$b('Abrir en App Store','https://apps.apple.com/mx/app/metatrader-5/id413251709')),
        'android'=>array('Android',$li(array('Descarga <b>MetaTrader 5</b> desde Google Play. El desarrollador debe ser <b>MetaQuotes</b>.','Abre el menú, entra a <b>Administrar cuentas</b> y toca el signo de más.','Busca el nombre de tu bróker y elige el servidor que te indicó.',$login)).$b('Abrir en Google Play','https://play.google.com/store/apps/details?id=net.metaquotes.metatrader5')),
        'windows'=>array('Windows',$li(array('Descarga el instalador desde la página oficial de MetaTrader 5.','Ábrelo y sigue los pasos. El programa baja solo lo que necesita.','En el menú <b>Archivo</b>, elige la opción para conectarte a tu cuenta de trading.',$login.' Elige también el servidor.')).$b('Descargar para Windows','https://www.metatrader5.com/es/download')),
        'mac'=>array('Mac',$li(array('Descarga la versión para macOS desde la página oficial de MetaTrader 5.','Abre el archivo y sigue los pasos de instalación.','En el menú <b>Archivo</b>, elige la opción para conectarte a tu cuenta de trading.',$login.' Elige también el servidor.')).$b('Descargar para Mac','https://www.metatrader5.com/es/download'))));
});
add_shortcode('auren_copia',static function() {
    return '<div class="au-sim" data-sim="copia"><div class="au-sim__ctrl">'.auren_rutas_slider('capital','Tu cuenta',100,5000,100,500).auren_rutas_slider('mov','La estrategia sube o baja',-30,30,1,-10).auren_rutas_slider('freno','Tu límite de pérdida',5,50,5,20)
        .'<p class="au-nota">Ejemplo sin comisiones ni diferencias de precio. En la vida real tu resultado puede ser distinto al de la estrategia.</p></div>
        <div class="au-sim__ver"><div class="au-cuentas"><div><small>Estrategia de ejemplo</small><b data-r="est"></b><span data-r="estp"></span></div><i aria-hidden="true"></i><div><small>Tu cuenta</small><b data-r="tu"></b><span data-r="tup"></span></div></div>
        <p class="au-sim__frase" aria-live="polite" data-r="frase"></p></div></div>';
});
add_shortcode('auren_reglas',static function() {
    $f=static fn($a,$b)=>'<div class="au-regla"><div><small>Como lo dices</small><p>“'.$a.'”</p></div><i aria-hidden="true">'.auren_rutas_icon('flecha').'</i><div><small>Como lo entiende un algoritmo</small><ul><li>'.implode('</li><li>',$b).'</li></ul></div></div>';
    return auren_rutas_tabs('Partes de una estrategia',array(
        'entrada'=>array('Entrada',$f('Entro cuando el precio rompe con fuerza.',array('Marca el precio más alto de las últimas 20 velas.','Espera a que una vela cierre arriba de ese precio.','Entra al abrir la siguiente vela.'))),
        'salida'=>array('Salida',$f('Me salgo si veo que ya no jala.',array('Límite de pérdida: debajo de la última vela.','Objetivo: el doble de esa distancia.','Si en 10 velas no llega a ninguno, cierra.'))),
        'riesgo'=>array('Riesgo',$f('Le meto poquito para no quemar la cuenta.',array('Arriesga 1% de la cuenta en cada operación.','Máximo dos operaciones abiertas.','Si pierde 3% en el día, deja de operar.'))),
        'horario'=>array('Horario',$f('Opero en las mañanas, cuando hay movimiento.',array('Solo abre operaciones de 7:30 a 11:00.','No opera 30 minutos antes ni después de una noticia importante.','Cierra todo el viernes a las 14:00.')))))
        .'<p class="au-nota">Son ejemplos para explicar cómo se escribe una regla. No son una recomendación para operar.</p>';
});
add_shortcode('auren_senal',static function() {
    $uid=get_current_user_id(); $s=$uid ? (array)get_user_meta($uid,'_auren_pasos',true) : array(); $ya=in_array('senales',(array)($s['avisos'] ?? array()),true);
    $b=$uid ? sprintf('<button type="button" class="au-boton au-boton--fuerte" data-aviso="senales"%s>%s<span>%s</span></button>',$ya ? ' disabled' : '',auren_rutas_icon($ya ? 'ok' : 'campana'),$ya ? 'Estás en la lista' : 'Quiero entrar a la lista') : '<a class="au-boton au-boton--fuerte" href="'.esc_url(home_url('/register/')).'">Crear mi cuenta gratis'.auren_rutas_icon('flecha').'</a>';
    return '<div class="au-senal"><div class="au-tel" role="img" aria-label="Ejemplo de cómo se verá una señal en la app de Auren"><div class="au-tel__hora">9:41</div><div class="au-aviso"><img src="'.esc_url(get_site_icon_url(96)).'" alt="" width="34" height="34"><div><b>Auren</b><span>Nueva señal de ejemplo</span></div><small>ahora</small></div>
        <div class="au-ficha"><p><b>EUR/USD</b><em>Ejemplo</em></p><dl><div><dt>Dirección</dt><dd>Compra</dd></div><div><dt>Entrada</dt><dd>1.0850</dd></div><div><dt>Límite de pérdida</dt><dd>1.0820</dd></div><div><dt>Objetivo</dt><dd>1.0910</dd></div></dl><p class="au-ficha__p">Por qué: el precio regresó a una zona donde ya había rebotado.</p></div></div>
        <div class="au-senal__t"><h3>Cada señal llega completa</h3><ul class="au-puntos"><li><b>Dónde entrar</b> y en qué dirección.</li><li><b>Dónde salir si sale mal.</b> Siempre con límite de pérdida.</li><li><b>Dónde está el objetivo.</b></li><li><b>Por qué se tomó,</b> para que aprendas y no solo copies.</li></ul><div aria-live="polite">'.$b.'</div></div></div>';
});
add_shortcode('auren_fondeo',static function() {
    return '<div class="au-sim" data-sim="fondeo"><div class="au-sim__ctrl">'.auren_rutas_slider('cuenta','Tamaño de la evaluación',5000,100000,5000,25000).auren_rutas_slider('riesgo','Riesgo por operación',0.25,3,0.25,1)
        .'<p class="au-nota">Usamos 5% de pérdida diaria y 10% de pérdida total, límites comunes en evaluaciones de dos fases. Revisa siempre las reglas vigentes de la empresa.</p></div>
        <div class="au-sim__ver"><div class="au-topes"><div><small>Límite del día</small><b data-r="dia"></b><p data-r="diat"></p><div class="au-fichas" data-r="diaf"></div></div><div><small>Límite total</small><b data-r="tot"></b><p data-r="tott"></p><div class="au-fichas" data-r="totf"></div></div></div><p class="au-sim__frase" aria-live="polite" data-r="frase"></p></div></div>';
});
add_shortcode('auren_revision',static function() {
    $o='<fieldset class="au-revision" data-revision><legend>Antes de enviar tu dinero</legend>';
    foreach(array('Escribí yo la dirección del bróker, no llegué por un mensaje.','La cuenta está a mi nombre.','Ya terminé la verificación de identidad.','Sé cuánto cobra de comisión y cómo se retira.','Es dinero que puedo perder sin afectar mis gastos.') as $t){ $o.='<label><input type="checkbox"><span>'.esc_html($t).'</span></label>'; }
    return $o.'<p aria-live="polite" data-fin>Marca los cinco puntos antes de continuar.</p></fieldset>';
});
