<?php
defined('ABSPATH') || exit;
/**
 * Partners in one place (Ajustes → Aliados de Auren). Pages say {broker} or {fondeo}, and buttons point to /ir/broker/ or /ir/fondeo/.
 * While a link is empty, its buttons say that it is not available yet instead of sending people nowhere.
 */
function auren_aliados($key=null) {
    $base=array('broker'=>array('nombre'=>'Bróker N.º 1','url'=>''),'fondeo'=>array('nombre'=>'Empresa de fondeo N.º 1','url'=>''),'copy'=>array('nombre'=>'Plataforma de copy trading','url'=>''));
    $saved=(array)get_option('auren_aliados',array());
    foreach($base as $k=>$v){ foreach($v as $f=>$d){ if(!empty($saved[$k][$f])){ $base[$k][$f]=(string)$saved[$k][$f]; } } }
    return $key===null ? $base : ($base[$key] ?? array('nombre'=>'','url'=>''));
}
add_action('admin_init',static function() {
    register_setting('auren_aliados','auren_aliados',array('type'=>'array','sanitize_callback'=>static function($in) {
        $out=array();
        foreach(array('broker','fondeo','copy') as $k){ $u=trim((string)($in[$k]['url'] ?? '')); $out[$k]=array('nombre'=>sanitize_text_field($in[$k]['nombre'] ?? ''),'url'=>str_starts_with($u,'https://') ? esc_url_raw($u) : ''); }
        return $out;
    }));
});
add_action('admin_menu',static function() {
    add_options_page('Aliados de Auren','Aliados de Auren','manage_options','auren-aliados',static function() {
        $labels=array('broker'=>'Bróker','fondeo'=>'Empresa de fondeo','copy'=>'Copy trading');
        echo '<div class="wrap"><h1>Aliados de Auren</h1><p>El nombre y el enlace se cambian solos en todas las páginas de Inversiones y Primeros Pasos.<br>Mientras un enlace esté vacío, sus botones dicen “Muy pronto”.</p><form method="post" action="options.php">';
        settings_fields('auren_aliados'); echo '<table class="form-table">'; $saved=(array)get_option('auren_aliados',array());
        foreach(auren_aliados() as $k=>$v){
            printf('<tr><th scope="row">%1$s</th><td><p><label>Nombre<br><input class="regular-text" name="auren_aliados[%2$s][nombre]" value="%3$s" placeholder="%4$s"></label></p><p><label>Tu enlace de afiliado (https)<br><input class="large-text" type="url" name="auren_aliados[%2$s][url]" value="%5$s"></label></p></td></tr>',esc_html($labels[$k]),esc_attr($k),esc_attr($saved[$k]['nombre'] ?? ''),esc_attr($v['nombre']),esc_attr($v['url']));
        }
        echo '</table>'; submit_button('Guardar'); echo '</form></div>';
    });
});

/** /ir/broker/ → affiliate link. /ir/cuenta/ → sign-up for visitors, first steps for members. */
add_action('template_redirect',static function() {
    if(!preg_match('#^/ir/([a-z]+)/?$#',(string)wp_parse_url($_SERVER['REQUEST_URI'] ?? '',PHP_URL_PATH),$m)){ return; }
    $to='';
    if($m[1]==='cuenta'){ $to=home_url(is_user_logged_in() ? '/primeros-pasos/' : '/register/'); }
    elseif($m[1]==='curso'){ $to=get_permalink(auren_pasos_course()); }
    elseif(isset(auren_aliados()[$m[1]])){ $to=auren_aliados($m[1])['url'] ?: home_url('/primeros-pasos/'); }
    if($to){ nocache_headers(); header('X-Robots-Tag: noindex'); wp_redirect($to,302,'Auren'); exit; }
},0);

add_filter('elementor/widget/render_content',static function($html) {
    if(!str_contains($html,'{') && !str_contains($html,'/ir/')){ return $html; }
    foreach(auren_aliados() as $k=>$v){
        $html=str_replace('{'.$k.'}',esc_html($v['nombre']),$html);
        $html=preg_replace_callback('#<a\b([^>]*?)href="(?:https?://[^"/]+)?/ir/'.$k.'/?"([^>]*)>(.*?)</a>#s',static function($m) use($k,$v) {
            if($v['url']){ return '<a'.$m[1].'href="'.esc_url(home_url('/ir/'.$k.'/')).'" target="_blank" rel="sponsored nofollow noopener"'.$m[2].'>'.$m[3].'</a>'; }
            return '<span'.preg_replace('/class="/','class="au-pronto ',$m[1].$m[2],1).'>'.preg_replace('#(<span class="elementor-button-text">)(.*?)(</span>)#s','$1$2 · Muy pronto$3',$m[3]).'</span>';
        },$html);
    }
    if(is_user_logged_in()){ $html=preg_replace('#(<a\b[^>]*href="[^"]*/ir/cuenta/?"[^>]*>.*?<span class="elementor-button-text">)(.*?)(</span>)#s','$1Ver mis primeros pasos$3',$html); }
    return $html;
});

/** The deposit guide talks about a specific broker: it is shown to Google once there is one. */
add_filter('rank_math/frontend/robots',static function($r) { if(auren_rutas_is() && auren_rutas_private(get_queried_object_id())){ $r['index']='noindex'; } return $r; },30);
add_filter('rank_math/sitemap/entry',static fn($url,$type,$o)=>$type==='post' && !empty($o->ID) && get_post_meta($o->ID,'_auren_ruta',true) && auren_rutas_private($o->ID) ? false : $url,20,3);
function auren_rutas_private($id) { $r=get_post_meta($id,'_auren_ruta',true); return $r==='primeros-pasos' || ($r==='deposito' && !auren_aliados('broker')['url']) || ($r==='fondeo' && !auren_aliados('fondeo')['url']) || $r==='senales'; }
