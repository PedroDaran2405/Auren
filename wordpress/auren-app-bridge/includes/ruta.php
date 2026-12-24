<?php
defined('ABSPATH') || exit;
/** First steps, partners, locked courses and the signals waitlist. Auren Rutas stays the only owner of that progress. */
function auren_app_has_rutas() { return function_exists('auren_pasos_state') && function_exists('auren_aliados'); }

/** Active membership (or admin). Free accounts only get the community. */
function auren_app_is_member($uid) {
    if(user_can($uid,'manage_options')){ return true; }
    $product=(int)apply_filters('auren_app_membresia',1684);
    return function_exists('wcs_user_has_subscription') && $product && wcs_user_has_subscription($uid,$product,'active');
}

function auren_app_ruta() {
    if(!auren_app_has_rutas()){ return auren_app_error('ruta_unavailable','Tus primeros pasos no están disponibles por ahora.',503); }
    $uid=get_current_user_id();
    $s=auren_pasos_state($uid);
    $partners=array();
    foreach(auren_aliados() as $k=>$v){ $partners[$k]=array('name'=>(string)$v['nombre'],'url'=>str_starts_with((string)$v['url'],'https://')?home_url('/ir/'.$k.'/'):null); }
    $steps=array();
    foreach(AUREN_PASOS as $id=>$credits){ $steps[]=array('id'=>$id,'done'=>in_array($id,$s['hechos'],true),'credits'=>$credits); }
    return array('steps'=>$steps,'path'=>$s['camino']?:null,'course_id'=>auren_pasos_course(),'classes'=>array('done'=>$s['vistas'],'total'=>$s['total']),
        'photo'=>(bool)$s['foto'],'post'=>(bool)$s['post'],'partners'=>$partners,'member'=>auren_app_is_member($uid),
        'locked'=>auren_app_locked_courses(),'videos'=>(object)auren_app_ruta_videos(),'signals'=>array('open'=>auren_app_signals_open(),'waiting'=>in_array('senales',$s['avisos'],true)));
}

function auren_app_save_ruta(WP_REST_Request $r) {
    if(!auren_app_has_rutas()){ return auren_app_error('ruta_unavailable','Tus primeros pasos no están disponibles por ahora.',503); }
    $step=$r->get_param('step'); $value=$r->get_param('value');
    if(!is_string($step) || !is_string($value) || !in_array($step,array('camino','cuenta','equipo','aviso'),true) || !auren_pasos_save(get_current_user_id(),$step,$value)){ return auren_app_error('invalid_step','No pudimos guardar este paso.',400); }
    return auren_app_ruta();
}

/** Published courses this account cannot open yet: name and picture only, never their lessons. */
function auren_app_locked_courses() {
    if(is_wp_error(auren_app_lms_ready())){ return array(); }
    $out=array();
    foreach(get_posts(array('post_type'=>'sfwd-courses','post_status'=>'publish','posts_per_page'=>20,'orderby'=>'ID','order'=>'ASC')) as $p){
        if(sfwd_lms_has_access($p->ID,get_current_user_id()) || post_password_required($p)){ continue; }
        $out[]=array('id'=>$p->ID,'title'=>auren_app_text(get_the_title($p)),'summary'=>auren_app_text(get_the_excerpt($p)),'image_url'=>get_the_post_thumbnail_url($p,'large')?:null,'lessons'=>count(auren_app_lessons($p->ID)?:array()));
    }
    return $out;
}

/** Finishing a step in the app pays the same Credits, once, as opening the page on the site. */
function auren_app_ruta_reward() {
    if(auren_app_has_rutas()){ $uid=get_current_user_id(); auren_pasos_reward($uid,auren_pasos_state($uid)); }
}

/** The YouTube video each page already shows in Elementor, so a video is uploaded once for the site and the app. */
function auren_app_ruta_videos() {
    $names=array('primeros-pasos'=>'pasos','deposito'=>'deposito','operar'=>'operar','copia'=>'copia','algoritmos'=>'algoritmos','fondeo'=>'fondeo','senales'=>'senales');$out=array();
    foreach(get_posts(array('post_type'=>'page','post_status'=>'publish','posts_per_page'=>20,'meta_key'=>'_auren_ruta')) as $p){
        $key=$names[get_post_meta($p->ID,'_auren_ruta',true)]??'';$data=json_decode((string)get_post_meta($p->ID,'_elementor_data',true),true);
        if(!$key || !is_array($data)){continue;}
        array_walk_recursive($data,static function($v,$k)use(&$out,$key){if($k==='youtube_url' && is_string($v) && $v!=='' && !isset($out[$key])){$id=auren_app_youtube_id($v);if($id){$out[$key]=$id;}}});
    }
    return $out;
}

/** Same request as the form on the Algoritmos page, answered by the Auren team by mail. */
function auren_app_strategy(WP_REST_Request $r) {
    $platform=$r->get_param('platform');$rules=$r->get_param('rules');$text=auren_app_text_input($r->get_param('text'),3000);$u=wp_get_current_user();
    if(is_wp_error($text)){return $text;}
    if(!in_array($platform,array('MetaTrader 5','MetaTrader 4','TradingView','Otra'),true) || !in_array($rules,array('Sí, completas','Más o menos','Todavía no'),true)){return auren_app_error('invalid_content','Revisa los datos.',400);}
    $key='auren_estrategia_'.$u->ID;if((int)get_transient($key)>=3){return auren_app_error('rate_limited','Ya enviaste varias solicitudes. Intenta mañana.',429);}
    $sent=wp_mail(apply_filters('auren_app_correo_estrategias','soporte@aurenfx.com'),'Estrategia para automatizar: '.$u->display_name,"Nombre: {$u->display_name}\nCorreo: {$u->user_email}\nDónde opera: $platform\nReglas por escrito: $rules\n\n$text\n\nEnviado desde la app de Auren.",array('Reply-To: '.$u->user_email));
    if(!$sent){return auren_app_error('mail_failed','No pudimos enviarla. Intenta de nuevo.',502);}
    set_transient($key,(int)get_transient($key)+1,DAY_IN_SECONDS);return array('sent'=>true);
}
