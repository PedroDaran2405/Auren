<?php
defined('ABSPATH') || exit;
/**
 * wp auren-rutas cargar <id> <ruta> [--reemplazar]
 * Carga plantillas/<ruta>.json en una página. Sin --reemplazar nunca toca una página que ya tenga contenido.
 */
WP_CLI::add_command('auren-rutas cargar',static function($args,$opts) {
    $id=absint($args[0] ?? 0); $r=sanitize_key($args[1] ?? ''); $file=__DIR__.'/plantillas/'.$r.'.json';
    if(get_post_type($id)!=='page' || !is_readable($file) || !class_exists('\Elementor\Plugin')){ WP_CLI::error('Falta la página, la plantilla o Elementor.'); }
    $j=json_decode(file_get_contents($file),true); $doc=\Elementor\Plugin::$instance->documents->get($id,false);
    if(!$j || empty($j['elements'])){ WP_CLI::error('La plantilla no es válida.'); }
    if($doc->get_elements_data() && empty($opts['reemplazar'])){ WP_CLI::error('La página ya tiene contenido. No se cambió nada.'); }
    wp_set_current_user((int)get_post_field('post_author',$id));
    update_post_meta($id,'_auren_ruta',$r); update_post_meta($id,'_elementor_edit_mode','builder');
    if(!$doc->save(array('elements'=>$j['elements'],'settings'=>array('template'=>'elementor_header_footer','hide_title'=>'yes')))){ WP_CLI::error('Elementor no pudo guardar.'); }
    wp_update_post(array('ID'=>$id,'post_title'=>$j['titulo']));
    foreach(array('rank_math_title'=>'seo','rank_math_description'=>'desc') as $k=>$f){ if(!empty($j[$f])){ update_post_meta($id,$k,wp_slash($j[$f])); } }
    if(!empty($j['poster'])){ set_post_thumbnail($id,(int)$j['poster']); }
    WP_CLI::success($r.': '.count($doc->get_elements_data()).' secciones, plantilla '.get_page_template_slug($id));
});

/** wp auren-rutas probar: recorre los pasos con una cuenta temporal, revisa que los Credits se den una sola vez y borra la cuenta. */
WP_CLI::add_command('auren-rutas probar',static function() {
    require_once ABSPATH.'wp-admin/includes/user.php';
    $u=wp_insert_user(array('user_login'=>'prueba-rutas-'.wp_generate_password(8,false),'user_pass'=>wp_generate_password(30),'user_email'=>'prueba-'.wp_generate_password(8,false).'@example.invalid','role'=>'subscriber'));
    if(is_wp_error($u)){ WP_CLI::error($u->get_error_message()); }
    $r=array(); $pts=static fn()=>(int)gamipress_get_user_points($u,'credits'); $ini=$pts();
    $r['inicia en cero']=auren_pasos_state($u)['hechos']===array();
    $r['guarda camino']=auren_pasos_save($u,'camino','fondeo') && auren_pasos_state($u)['camino']==='fondeo';
    $r['rechaza camino falso']=!auren_pasos_save($u,'camino','otro');
    $r['no deja marcar el curso']=!auren_pasos_save($u,'curso','1');
    auren_pasos_save($u,'cuenta','1'); auren_pasos_save($u,'equipo','1');
    $r['marca cuenta y equipo']=array_values(auren_pasos_state($u)['hechos'])===array('camino','cuenta','equipo');
    auren_pasos_save($u,'equipo','0');
    $r['desmarca']=!in_array('equipo',auren_pasos_state($u)['hechos'],true);
    auren_pasos_reward($u,auren_pasos_state($u)); $r['depositar no da Credits']=$pts()===$ini;
    auren_pasos_save($u,'aviso','senales'); $r['lista de senales']=auren_pasos_state($u)['avisos']===array('senales') && auren_pasos_state($u)['camino']==='fondeo';
    $s=auren_pasos_state($u); $s['hechos'][]='curso'; auren_pasos_reward($u,$s); auren_pasos_reward($u,$s);
    $r['curso da 100 una sola vez']=$pts()===$ini+100;
    wp_delete_user($u); $r['cuenta borrada']=!get_userdata($u);
    foreach($r as $k=>$ok){ WP_CLI::log(($ok ? 'OK    ' : 'FALLA ').$k); }
    in_array(false,$r,true) ? WP_CLI::error('Hay fallas.') : WP_CLI::success('Todo bien.');
});
