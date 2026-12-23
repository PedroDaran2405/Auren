<?php
defined('ABSPATH') || exit;
/**
 * What Google gets to see. Pages without content, internal tools and member areas stay out of the index and the sitemap.
 * An empty page comes back by itself as soon as someone writes something in it.
 */
function auren_seo_hidden($post) {
    $post=get_post($post); if(!$post){ return false; }
    if(in_array($post->post_type,array('logros','rangos'),true)){ return true; }
    if($post->post_type==='sfwd-courses'){ return get_post_meta($post->ID,'_sfwd-courses',true) && ($post->post_name==='construye-tu-imperio-digital-el-poder-de-la-marca-personal'); }
    if($post->post_type!=='page'){ return false; }
    static $keep=null;
    $keep=$keep ?? array_filter(array_map('intval',array(get_option('page_on_front'),get_option('page_for_posts'),function_exists('wc_get_page_id') ? wc_get_page_id('shop') : 0)));
    if(in_array($post->ID,$keep,true)){ return false; }
    if(get_post_meta($post->ID,'_auren_landing',true)==='1' || str_starts_with($post->post_name,'landing-skool')){ return true; }
    $bp=function_exists('bp_get_option') ? array_map('intval',(array)bp_get_option('bp-pages')) : array();
    if(in_array($post->ID,$bp,true)){ return !in_array($post->ID,array($bp['register'] ?? 0,$bp['terms'] ?? 0,$bp['privacy'] ?? 0),true) && !in_array($post->post_name,array('terms-of-service','privacy-policy'),true); }
    if(in_array($post->post_name,array('panel-de-estudiantes','registro-de-estudiante','pagina-de-registro-para-instructores','pre-registro','verlogros','documents','videos','photos','forums','moderation','activate','escritorio'),true)){ return true; }
    $text=trim(wp_strip_all_tags(strip_shortcodes($post->post_content)));
    $builder=(string)get_post_meta($post->ID,'_elementor_data',true);
    return $text==='' && strlen($builder)<20 && !has_shortcode($post->post_content,'cmplz-document');
}
add_filter('rank_math/frontend/robots',static function($robots) {
    $member=(function_exists('is_buddypress') && is_buddypress() && !(function_exists('bp_is_register_page') && bp_is_register_page())) || is_post_type_archive(array('logros','rangos','topic'));
    if($member || (is_singular() && auren_seo_hidden(get_queried_object_id()))){ $robots['index']='noindex'; $robots['follow']='follow'; }
    return $robots;
},20);
add_filter('rank_math/sitemap/entry',static fn($url,$type,$object)=>$type==='post' && !empty($object->ID) && auren_seo_hidden($object->ID) ? false : $url,10,3);

/** Sign-up page: the community plugin ships it in English. */
function auren_seo_is_register() { return function_exists('bp_is_register_page') && bp_is_register_page(); }
add_filter('pre_get_document_title',static fn($t)=>auren_seo_is_register() ? 'Regístrate gratis en Auren FX: comunidad de trading' : $t,9999);
foreach(array('rank_math/frontend/title','rank_math/opengraph/facebook/og_title') as $h){ add_filter($h,static fn($t)=>auren_seo_is_register() ? 'Regístrate gratis en Auren FX: comunidad de trading' : $t,99); }
add_filter('rank_math/frontend/description',static fn($d)=>auren_seo_is_register() ? 'Crea tu cuenta gratis en Auren FX y entra a la comunidad de trading en español. Los cursos están disponibles con la membresía de 10 USD al mes.' : $d,99);
