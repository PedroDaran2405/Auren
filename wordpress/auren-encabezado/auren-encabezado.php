<?php
/**
 * Plugin Name: Auren Encabezado
 * Description: Encabezado flotante de cristal para la comunidad de Auren. Solo cambia la apariencia: menús, notificaciones y carrito siguen siendo los de BuddyBoss.
 * Version: 1.3.0
 * Requires PHP: 8.1
 * License: GPL-2.0-or-later
 */
defined('ABSPATH') || exit;
define('AUREN_ENCABEZADO_VERSION','1.3.0');

/** After the theme and its options, so nothing has to be edited there. */
add_action('wp_enqueue_scripts',static function() {
    $u=plugins_url('assets/',__FILE__);
    wp_enqueue_style('auren-encabezado',$u.'encabezado.css',array(),AUREN_ENCABEZADO_VERSION);
    wp_enqueue_script('auren-encabezado',$u.'encabezado.js',array(),AUREN_ENCABEZADO_VERSION,array('in_footer'=>true,'strategy'=>'defer'));
},10000);

add_filter('body_class',static function($classes) {
    if(!isset($_GET['elementor-preview'])){ $classes[]='auren-cristal'; }
    return $classes;
});
