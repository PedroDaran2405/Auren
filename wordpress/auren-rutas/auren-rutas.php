<?php
/**
 * Plugin Name: Auren Rutas
 * Description: Páginas de Inversiones y Primeros Pasos: avance del alumno, aliados y simuladores. El contenido se edita en Elementor.
 * Version: 1.0.4
 * Requires PHP: 8.1
 * License: GPL-2.0-or-later
 */
defined('ABSPATH') || exit;
define('AUREN_RUTAS_VERSION','1.0.4');
require __DIR__.'/aliados.php';
require __DIR__.'/pasos.php';
require __DIR__.'/simuladores.php';
if(defined('WP_CLI') && WP_CLI){ require __DIR__.'/cargar.php'; }

/** Only pages flagged with the _auren_ruta field are affected. */
function auren_rutas_is() { $id=is_singular('page') ? get_queried_object_id() : 0; return $id && get_post_meta($id,'_auren_ruta',true)!==''; }

add_filter('body_class',static fn($c)=>auren_rutas_is() ? array_merge($c,array('au-ruta','au-ruta-'.sanitize_html_class(get_post_meta(get_queried_object_id(),'_auren_ruta',true)))) : $c,99);

add_action('wp_enqueue_scripts',static function() {
    if(!auren_rutas_is()){ return; }
    $u=plugins_url('assets/',__FILE__);
    wp_enqueue_style('auren-rutas',$u.'rutas.css',array(),AUREN_RUTAS_VERSION);
    wp_enqueue_script('auren-rutas',$u.'rutas.js',array(),AUREN_RUTAS_VERSION,true);
    wp_localize_script('auren-rutas','aurenRutas',array('url'=>admin_url('admin-ajax.php'),'nonce'=>is_user_logged_in() ? wp_create_nonce('auren_rutas') : ''));
},60);

add_action('elementor/elements/categories_registered',static fn($m)=>$m->add_category('auren',array('title'=>'Auren')));
add_action('elementor/widgets/register',static function($m) {
    require_once __DIR__.'/widgets/pasos.php';
    $m->register(new Auren_Rutas_Pasos());
});

/** Icons, drawn in one style. */
function auren_rutas_icon($n) {
    $p=array('play'=>'<path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2z"/>','ok'=>'<path d="M4.5 12.500l5 5L19.5 7"/>','flecha'=>'<path d="M5 12h14M13 6l6 6-6 6"/>','campana'=>'<path d="M6 10a6 6 0 0 1 12 0c0 6 2.5 7 2.5 7h-17S6 16 6 10zM10 20.500a2.2 2.2 0 0 0 4 0"/>','curso'=>'<path d="M3 6.500c3-1.5 6-1.5 9 .5 3-2 6-2 9-.5V19c-3-1.5-6-1.5-9 .5-3-2-6-2-9-.5zM12 7v12.5"/>','camino'=>'<path d="M12 21v-7M12 14L5 7M12 14l7-7M5 11V7h4M19 11V7h-4"/>','cuenta'=>'<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M3 10h18M7 14.500h4"/>','equipo'=>'<rect x="3" y="5" width="13" height="10" rx="2"/><path d="M7 19h6M9.5 15v4"/><rect x="17" y="9" width="4.5" height="10" rx="1.3"/>','gente'=>'<circle cx="9" cy="9" r="3.3"/><path d="M3 19c.5-3.5 3-5 6-5s5.5 1.5 6 5M16 6.200a3 3 0 0 1 0 5.600M18 14.500c1.7.7 2.7 2.2 3 4.5"/>');
    return '<svg class="au-i" viewBox="0 0 24 24" aria-hidden="true">'.($p[$n] ?? '').'</svg>';
}
