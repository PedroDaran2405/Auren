<?php
/**
 * Plugin Name: Auren Landings
 * Description: Páginas de campaña sin encabezado ni pie, con galería, reseñas y botón fijo. El contenido se edita en Elementor.
 * Version: 1.1.2
 * Requires PHP: 8.1
 * License: GPL-2.0-or-later
 */
defined('ABSPATH') || exit;
define('AUREN_LANDINGS_VERSION','1.1.2');

/** Only pages flagged with the _auren_campana field are affected. */
function auren_landings_is() {
    $id=is_singular('page') ? get_queried_object_id() : 0;
    return $id && get_post_meta($id,'_auren_campana',true)==='1';
}

add_filter('body_class',static function($classes) {
    return auren_landings_is() ? array_merge(array_diff($classes,array('auren-cristal','bb-buddypanel')),array('auren-campana')) : $classes;
},99);

/** Same page for everybody: the admin bar would cover the top of the design. */
add_filter('show_admin_bar',static function($show) { return did_action('wp') && auren_landings_is() ? false : $show; },99);

/** Campaign variants are near copies of each other: they are reached from ads, not from search. */
add_filter('wp_robots',static function($robots) { return auren_landings_is() ? array('noindex'=>true,'nofollow'=>true) : $robots; },99);
add_filter('rank_math/frontend/robots',static function($robots) { return auren_landings_is() ? array('index'=>'noindex','follow'=>'nofollow') : $robots; },99);

add_action('wp_head',static function() {
    if(!auren_landings_is()){ return; }
    $dark=get_post_meta(get_queried_object_id(),'_auren_tema',true)==='azul';
    echo '<meta name="theme-color" content="'.($dark ? '#020A22' : '#ffffff').'"><script>document.documentElement.classList.add("sk-js")</script>';
},1);

add_action('wp_enqueue_scripts',static function() {
    if(!auren_landings_is()){ return; }
    $u=plugins_url('assets/',__FILE__);
    wp_enqueue_style('auren-landings',$u.'landings.css',array(),AUREN_LANDINGS_VERSION);
    wp_enqueue_script('auren-landings',$u.'landings.js',array(),AUREN_LANDINGS_VERSION,true);
},50);

/** Theme and community styles stay out, so the page looks as set in Elementor and loads fast. */
function auren_landings_clean() {
    if(!auren_landings_is() || isset($_GET['elementor-preview'])){ return; }
    foreach(wp_styles()->queue as $handle){
        if(!preg_match('/^(elementor|auren-landings|widget-|e-|swiper|google-fonts|editor|font-awesome|cmplz|cookie)/',$handle)){ wp_dequeue_style($handle); }
    }
}
add_action('wp_print_styles','auren_landings_clean',9999);
add_action('wp_print_footer_scripts','auren_landings_clean',1);

/** Community, course and store scripts are not used here. Analytics, ad pixels, cookies and anything unknown stay. */
function auren_landings_clean_scripts() {
    if(!auren_landings_is() || isset($_GET['elementor-preview'])){ return; }
    $scripts=wp_scripts();
    foreach($scripts->queue as $handle){
        $src=isset($scripts->registered[$handle]) ? (string)$scripts->registered[$handle]->src : '';
        $community=preg_match('#/(plugins/(buddyboss-platform|buddyboss-platform-pro|sfwd-lms|gamipress|gamipress-pro|auren-encabezado)|themes/buddyboss-theme(-child)?)/#',$src);
        $store=str_contains($src,'/plugins/woocommerce/') && !preg_match('#sourcebuster|order-attribution#',$src);
        if($community || $store || str_starts_with($handle,'bb-pro-onesignal') || in_array($handle,array('heartbeat','comment-reply'),true)){ wp_dequeue_script($handle); }
    }
}
add_action('wp_print_scripts','auren_landings_clean_scripts',9999);
add_action('wp_print_footer_scripts','auren_landings_clean_scripts',1);

/** True when a card can really be charged every month. With Stripe in test mode, only the shop team gets to the checkout. */
function auren_landings_can_charge() {
    if(!function_exists('WC') || !class_exists('WC_Subscriptions')){ return false; }
    foreach(WC()->payment_gateways()->payment_gateways() as $gateway){
        if($gateway->enabled!=='yes' || !$gateway->supports('subscriptions') || !$gateway->is_available()){ continue; }
        if(str_starts_with($gateway->id,'stripe')){
            $settings=(array)get_option('woocommerce_stripe_settings',array());
            if(($settings['testmode'] ?? 'no')==='yes' && !current_user_can('manage_woocommerce')){ continue; }
        }
        return true;
    }
    return false;
}

/** Link of the "Unirse" buttons: /?auren_unirse=mensual (or anual). Goes to the checkout, or to the free sign-up while there is no way to pay. */
add_action('template_redirect',static function() {
    $plan=isset($_GET['auren_unirse']) && is_string($_GET['auren_unirse']) ? sanitize_key($_GET['auren_unirse']) : '';
    $skus=array('mensual'=>'AUREN-MENSUAL','anual'=>'AUREN-ANUAL');
    if(!isset($skus[$plan])){ return; }
    nocache_headers();
    $to=is_user_logged_in() ? home_url('/panel-de-estudiantes/') : home_url('/register/');
    if(auren_landings_can_charge()){
        $variation=wc_get_product(wc_get_product_id_by_sku($skus[$plan]));
        $parent=$variation ? $variation->get_parent_id() : 0;
        $member=$parent && is_user_logged_in() && wcs_user_has_subscription(get_current_user_id(),$parent,'active');
        if($parent && !$member && $variation->is_purchasable() && WC()->cart){
            $there=false;
            foreach(WC()->cart->get_cart() as $key=>$item){
                if((int)$item['product_id']!==$parent){ continue; }
                if((int)$item['variation_id']===$variation->get_id()){ $there=true; }else{ WC()->cart->remove_cart_item($key); }
            }
            if($there || WC()->cart->add_to_cart($parent,1,$variation->get_id(),$variation->get_variation_attributes())){ $to=wc_get_checkout_url(); }
        }
    }
    wp_safe_redirect($to);
    exit;
},1);

add_filter('display_post_states',static function($states,$post) {
    if(get_post_meta($post->ID,'_auren_campana',true)==='1'){ $states['auren_campana']='Campaña'; }
    return $states;
},10,2);

/**
 * wp auren-landings cargar <id> <1|2>
 * Carga plantilla-<n>.php en una página marcada como campaña. Nunca toca una página que ya tenga contenido.
 */
if(defined('WP_CLI') && WP_CLI){
    WP_CLI::add_command('auren-landings cargar',static function($args,$opts) {
        $id=absint($args[0] ?? 0);
        $n=absint($args[1] ?? 0);
        $file=__DIR__.'/plantilla-'.$n.'.php';
        if(get_post_type($id)!=='page' || get_post_meta($id,'_auren_campana',true)!=='1'){ WP_CLI::error('La página no está marcada como campaña.'); }
        if(!class_exists('\Elementor\Plugin') || !in_array($n,array(1,2),true) || !is_readable($file)){ WP_CLI::error('Falta Elementor o la plantilla.'); }
        $doc=\Elementor\Plugin::$instance->documents->get($id,false);
        if($doc->get_elements_data() && empty($opts['reemplazar'])){ WP_CLI::error('La página ya tiene contenido. No se cambió nada.'); }
        $data=json_decode(include $file,true);
        if(!is_array($data) || !$data){ WP_CLI::error('La plantilla no es válida.'); }
        wp_set_current_user((int)get_post_field('post_author',$id));
        $color=get_post_meta($id,'_auren_tema',true)==='azul' ? '#020A22' : '#FFFFFF';
        if(!$doc->save(array('elements'=>$data,'settings'=>array('background_background'=>'classic','background_color'=>$color,'hide_title'=>'yes')))){ WP_CLI::error('Elementor no pudo guardar la página.'); }
        WP_CLI::success(count($doc->get_elements_data()).' secciones cargadas. Estado: '.get_post_status($id));
    });
}
