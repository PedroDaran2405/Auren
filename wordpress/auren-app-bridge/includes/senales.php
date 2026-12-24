<?php
defined('ABSPATH') || exit;
/**
 * Signals channel, inside the app only. Auren publishes them in the admin menu "Señales"; active members read them.
 * The channel stays closed (waitlist) until it is opened in Señales → Canal.
 */
const AUREN_SENAL_ESTADOS=array('abierta'=>'Abierta','objetivo'=>'Llegó al objetivo','perdida'=>'Tocó el límite de pérdida','cerrada'=>'Cerrada antes','cancelada'=>'Cancelada');
const AUREN_SENAL_CAMPOS=array('entrada'=>'Entrada','stop'=>'Límite de pérdida','objetivo'=>'Objetivo');
function auren_app_signals_open() { return get_option('auren_app_canal_senales','')==='1'; }

add_action('init',static function() {
    register_post_type('auren_senal',array('labels'=>array('name'=>'Señales','singular_name'=>'Señal','add_new'=>'Nueva señal','add_new_item'=>'Nueva señal','edit_item'=>'Editar señal','all_items'=>'Todas las señales','not_found'=>'Todavía no hay señales.','search_items'=>'Buscar señales'),
        'public'=>false,'show_ui'=>true,'show_in_rest'=>false,'exclude_from_search'=>true,'publicly_queryable'=>false,'menu_icon'=>'dashicons-chart-line','menu_position'=>26,'supports'=>array('title'),
        'capabilities'=>array_fill_keys(array('edit_post','read_post','delete_post','edit_posts','edit_others_posts','publish_posts','read_private_posts','delete_posts','create_posts','delete_others_posts','edit_published_posts','delete_published_posts'),'manage_options'),'map_meta_cap'=>false));
});
add_filter('enter_title_here',static fn($t,$p)=>$p->post_type==='auren_senal'?'Instrumento, por ejemplo EUR/USD':$t,10,2);
add_action('add_meta_boxes_auren_senal',static function() {
    add_meta_box('auren_senal','Datos de la señal',static function($p) {
        $m=static fn($k)=>(string)get_post_meta($p->ID,'_senal_'.$k,true); wp_nonce_field('auren_senal','auren_senal_n');
        echo '<style>#auren_senal .c{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px}#auren_senal label{display:grid;gap:5px;font-weight:600}#auren_senal textarea{min-height:90px}#auren_senal p{margin:14px 0 0}</style><div class="c"><label>Dirección<select name="senal[direccion]">';
        foreach(array('compra'=>'Compra','venta'=>'Venta') as $k=>$l){ printf('<option value="%s"%s>%s</option>',$k,selected($m('direccion'),$k,false),$l); }
        echo '</select></label>';
        foreach(AUREN_SENAL_CAMPOS as $k=>$l){ printf('<label>%s<input name="senal[%s]" value="%s" inputmode="decimal" required></label>',$l,$k,esc_attr($m($k))); }
        echo '<label>Estado<select name="senal[estado]">';
        foreach(AUREN_SENAL_ESTADOS as $k=>$l){ printf('<option value="%s"%s>%s</option>',$k,selected($m('estado')?:'abierta',$k,false),$l); }
        echo '</select></label></div><p><label>Por qué se toma<textarea name="senal[razon]" required>'.esc_textarea($m('razon')).'</textarea></label></p><p>La señal se publica solo con los cinco datos completos y el límite de pérdida del lado correcto.</p>';
    },'auren_senal','normal','high');
});
function auren_app_signal_check($s) {
    foreach(array('entrada','stop','objetivo') as $k){ if(!is_numeric($s[$k] ?? '') || (float)$s[$k]<=0){ return false; } }
    [$e,$x,$o]=array((float)$s['entrada'],(float)$s['stop'],(float)$s['objetivo']);
    return trim($s['razon'] ?? '')!=='' && in_array($s['direccion'] ?? '',array('compra','venta'),true) && isset(AUREN_SENAL_ESTADOS[$s['estado'] ?? '']) && ($s['direccion']==='compra'?$x<$e && $o>$e:$x>$e && $o<$e);
}
add_action('save_post_auren_senal',static function($id) {
    if(wp_is_post_revision($id) || !isset($_POST['auren_senal_n']) || !wp_verify_nonce(sanitize_key($_POST['auren_senal_n']),'auren_senal') || !current_user_can('manage_options')){ return; }
    $in=(array)wp_unslash($_POST['senal'] ?? array()); $s=array();
    foreach(array('direccion','estado') as $k){ $s[$k]=sanitize_key($in[$k] ?? ''); }
    foreach(array_keys(AUREN_SENAL_CAMPOS) as $k){ $s[$k]=str_replace(',','.',preg_replace('/\s/','',sanitize_text_field($in[$k] ?? ''))); }
    $s['razon']=sanitize_textarea_field($in['razon'] ?? '');
    foreach($s as $k=>$v){ update_post_meta($id,'_senal_'.$k,wp_slash($v)); }
    if(get_post_status($id)==='publish' && (!auren_app_signal_check($s) || get_post_field('post_title',$id)==='')){
        global $wpdb; $wpdb->update($wpdb->posts,array('post_status'=>'draft'),array('ID'=>$id)); clean_post_cache($id);
        set_transient('auren_senal_mal_'.get_current_user_id(),1,60);
    }
},20);
add_action('admin_notices',static function() { $k='auren_senal_mal_'.get_current_user_id(); if(get_transient($k)){ delete_transient($k); echo '<div class="notice notice-error"><p>La señal quedó como borrador: revisa que estén todos los datos y que el límite de pérdida esté del lado contrario al objetivo.</p></div>'; } });
add_action('admin_menu',static function() {
    add_submenu_page('edit.php?post_type=auren_senal','Canal','Canal','manage_options','auren-canal',static function() {
        if(isset($_POST['auren_canal']) && check_admin_referer('auren_canal')){ update_option('auren_app_canal_senales',!empty($_POST['abierto'])?'1':'',false); echo '<div class="notice notice-success"><p>Guardado.</p></div>'; }
        global $wpdb; $n=(int)$wpdb->get_var($wpdb->prepare("SELECT COUNT(*) FROM {$wpdb->usermeta} WHERE meta_key='_auren_pasos' AND meta_value LIKE %s",'%"senales"%'));
        echo '<div class="wrap"><h1>Canal de señales</h1><p>Mientras está cerrado, la app muestra la lista de espera. Al abrirlo, las personas con membresía activa ven aquí tus señales publicadas.</p><p><b>'.$n.'</b> en la lista de espera.</p><form method="post">'; wp_nonce_field('auren_canal');
        echo '<p><label><input type="checkbox" name="abierto" value="1" '.checked(auren_app_signals_open(),true,false).'> Canal abierto</label></p><input type="hidden" name="auren_canal" value="1">'; submit_button('Guardar'); echo '</form></div>';
    });
});
function auren_app_signals($page) {
    $uid=get_current_user_id();
    if(!auren_app_signals_open()){ return array('open'=>false,'member'=>auren_app_is_member($uid),'items'=>array(),'next_page'=>null); }
    if(!auren_app_is_member($uid)){ return array('open'=>true,'member'=>false,'items'=>array(),'next_page'=>null); }
    $q=new WP_Query(array('post_type'=>'auren_senal','post_status'=>'publish','posts_per_page'=>20,'paged'=>$page)); $items=array();
    foreach($q->posts as $p){ $s=array(); foreach(array('direccion','entrada','stop','objetivo','estado','razon') as $k){ $s[$k]=(string)get_post_meta($p->ID,'_senal_'.$k,true); }
        if(auren_app_signal_check($s)){ $items[]=array('id'=>$p->ID,'symbol'=>auren_app_text($p->post_title),'side'=>$s['direccion'],'entry'=>$s['entrada'],'stop'=>$s['stop'],'target'=>$s['objetivo'],'status'=>$s['estado'],'status_label'=>AUREN_SENAL_ESTADOS[$s['estado']],'reason'=>$s['razon'],'date'=>get_post_time('c',true,$p)); } }
    return array('open'=>true,'member'=>true,'items'=>$items,'next_page'=>$page<$q->max_num_pages?$page+1:null);
}
