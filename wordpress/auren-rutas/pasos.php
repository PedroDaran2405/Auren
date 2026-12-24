<?php
defined('ABSPATH') || exit;
/**
 * First steps, with real progress per member.
 * Steps that the site can check (course, community) give Auren Credits once. Opening or funding an account never gives Credits:
 * nobody should be pushed to deposit money for points.
 */
const AUREN_PASOS=array('curso'=>100,'camino'=>0,'cuenta'=>0,'equipo'=>0,'comunidad'=>100);
const AUREN_CAMINOS=array('propio','copy','fondeo');

function auren_pasos_course() { return (int)apply_filters('auren_pasos_curso',1010); }
function auren_pasos_state($uid) {
    $s=(array)get_user_meta($uid,'_auren_pasos',true); $c=auren_pasos_course(); $out=array('hechos'=>array(),'camino'=>in_array($s['camino'] ?? '',AUREN_CAMINOS,true) ? $s['camino'] : '','avisos'=>(array)($s['avisos'] ?? array()),'total'=>0,'vistas'=>0,'foto'=>false,'post'=>false);
    if(function_exists('learndash_course_get_steps_count')){
        $out['total']=(int)learndash_course_get_steps_count($c); $out['vistas']=min($out['total'],(int)learndash_course_get_completed_steps($uid,$c));
        if(learndash_course_completed($uid,$c)){ $out['hechos'][]='curso'; }
    }
    if($out['camino']){ $out['hechos'][]='camino'; }
    foreach(array('cuenta','equipo') as $k){ if(!empty($s[$k])){ $out['hechos'][]=$k; } }
    $out['foto']=function_exists('bp_get_user_has_avatar') && bp_get_user_has_avatar($uid);
    if(function_exists('bp_activity_get')){
        $a=bp_activity_get(array('per_page'=>1,'count_total'=>false,'show_hidden'=>true,'privacy'=>array('public','loggedin','friends','onlyme'),'filter'=>array('user_id'=>$uid,'action'=>'activity_update'))); $out['post']=!empty($a['activities']);
    }
    if($out['foto'] && $out['post']){ $out['hechos'][]='comunidad'; }
    return $out;
}
/** add_user_meta(…, unique) is the lock: a second visit cannot pay twice. */
function auren_pasos_reward($uid,$state) {
    if(!function_exists('gamipress_award_points_to_user')){ return; }
    foreach(array('curso'=>'Terminó el curso de bienvenida','comunidad'=>'Puso su foto y publicó en la comunidad') as $k=>$why){
        if(in_array($k,$state['hechos'],true) && add_user_meta($uid,'_auren_pasos_credits_'.$k,time(),true)){ gamipress_award_points_to_user($uid,AUREN_PASOS[$k],'credits',array('reason'=>'Primeros pasos: '.$why,'log_type'=>'points_award')); }
    }
}
function auren_pasos_save($uid,$k,$v) {
    $s=(array)get_user_meta($uid,'_auren_pasos',true); unset($s[0]);
    if($k==='camino' && in_array($v,AUREN_CAMINOS,true)){ $s['camino']=$v; }
    elseif(in_array($k,array('cuenta','equipo'),true)){ if($v==='1'){ $s[$k]=time(); }else{ unset($s[$k]); } }
    elseif($k==='aviso' && $v==='senales'){ $s['avisos']=array_values(array_unique(array_merge((array)($s['avisos'] ?? array()),array('senales')))); }
    else{ return false; }
    update_user_meta($uid,'_auren_pasos',$s);
    return true;
}
add_action('wp_ajax_auren_rutas',static function() {
    check_ajax_referer('auren_rutas','nonce');
    $uid=get_current_user_id();
    if(!auren_pasos_save($uid,sanitize_key($_POST['paso'] ?? ''),sanitize_key($_POST['valor'] ?? ''))){ wp_send_json_error(null,400); }
    wp_send_json_success(auren_pasos_state($uid));
});
/** Credits arrive as soon as the step is finished, without waiting for a visit to the page. */
add_action('learndash_course_completed',static function($d) { if(!empty($d['user']->ID) && (int)($d['course']->ID ?? 0)===auren_pasos_course()){ $u=(int)$d['user']->ID; $s=auren_pasos_state($u); $s['hechos'][]='curso'; auren_pasos_reward($u,$s); } });
