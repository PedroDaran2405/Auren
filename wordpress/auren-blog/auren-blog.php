<?php
/**
 * Plugin Name: Auren Blog
 * Description: Diseño del blog (portada, categorías y artículos) sobre las entradas normales de WordPress. Los textos se editan en Entradas; el SEO, en Rank Math.
 * Version: 1.1.0
 * Requires PHP: 8.1
 * License: GPL-2.0-or-later
 */
defined('ABSPATH') || exit;
define('AUREN_BLOG_VERSION','1.1.0');

function auren_blog_is_list() { return is_home() || is_category() || is_tag() || (is_author() && !function_exists('bp_is_user')) || is_date(); }
function auren_blog_is_post() { return is_singular('post'); }
function auren_blog_active() { return !is_admin() && !is_feed() && (auren_blog_is_list() || auren_blog_is_post()); }
function auren_blog_url() { $id=(int)get_option('page_for_posts'); return $id ? get_permalink($id) : home_url('/'); }

add_filter('template_include',static function($template) {
    if(!auren_blog_active() || isset($_GET['elementor-preview'])){ return $template; }
    return __DIR__.'/plantillas/'.(auren_blog_is_post() ? 'articulo.php' : 'lista.php');
},99);

add_action('wp_enqueue_scripts',static function() {
    if(!auren_blog_active()){ return; }
    $u=plugins_url('assets/',__FILE__);
    wp_enqueue_style('auren-blog',$u.'blog.css',array(),AUREN_BLOG_VERSION);
    wp_enqueue_script('auren-blog',$u.'blog.js',array(),AUREN_BLOG_VERSION,array('in_footer'=>true,'strategy'=>'defer'));
    if(auren_blog_is_post() && comments_open() && get_option('thread_comments')){ wp_enqueue_script('comment-reply'); }
},60);
add_filter('body_class',static function($c) { return auren_blog_active() ? array_merge(array_diff($c,array('has-sidebar','sidebar-right','sidebar-left')),array('ab-blog')) : $c; },99);

/** 12 per page fills every row; the search box stays inside the blog. */
add_action('pre_get_posts',static function($q) {
    if(is_admin() || !$q->is_main_query() || !($q->is_home() || $q->is_category() || $q->is_tag())){ return; }
    $q->set('posts_per_page',12);
    if($q->is_home() && auren_blog_search()!==''){ $q->set('s',auren_blog_search()); $q->set('post_type','post'); $q->set('ignore_sticky_posts',true); $q->is_home=true; $q->is_search=false; }
});
function auren_blog_search() { return isset($_GET['buscar']) && is_string($_GET['buscar']) ? mb_substr(trim(sanitize_text_field(wp_unslash($_GET['buscar']))),0,80) : ''; }

/* ---------- SEO: Rank Math does the work, this only fills what depends on the design ---------- */
add_filter('rank_math/frontend/robots',static function($r) {
    if(is_home() && auren_blog_search()!==''){ $r['index']='noindex'; }
    if(is_tag()){ $r['index']='noindex'; $r['follow']='follow'; }
    return $r;
},99);
add_filter('language_attributes',static function($a) { return auren_blog_active() ? preg_replace('/lang="es[^"]*"/','lang="es-MX"',$a) : $a; },99);
foreach(array('facebook','twitter') as $auren_blog_net){ add_filter("rank_math/opengraph/{$auren_blog_net}/og_locale",static fn($l)=>auren_blog_active() ? 'es_MX' : $l); }

/** Old addresses keep working: earlier articles linked to paths that never existed or have been renamed. */
add_action('template_redirect',static function() {
    if(!is_404()){ return; }
    $path=trim((string)wp_parse_url(wp_unslash($_SERVER['REQUEST_URI'] ?? ''),PHP_URL_PATH),'/');
    $terms=array('categoria-aprende-trading'=>'empieza-desde-cero','categoria-copy-trading'=>'copy-trading','categoria-vantage'=>'brokers-y-seguridad','categoria-auren-fx-academy'=>'auren-fx');
    $to='';
    if($path==='registro-vantage'){ $to=home_url('/register/'); }
    elseif(preg_match('#^blog/([a-z0-9-]+)$#',$path,$m) && ($p=get_page_by_path($m[1],OBJECT,'post')) && $p->post_status==='publish'){ $to=get_permalink($p); }
    elseif(preg_match('#^category/([a-z0-9-]+)$#',$path,$m) && isset($terms[$m[1]])){ $l=get_term_link($terms[$m[1]],'category'); $to=is_wp_error($l) ? '' : $l; }
    if($to){ wp_safe_redirect($to,301); exit; }
},5);

/* ---------- Pieces used by the templates ---------- */
function auren_blog_icon($slug) {
    $i=array(
        'todos'=>'<path d="M4 5h7v7H4zM13 5h7v7h-7zM4 14h7v5H4zM13 14h7v5h-7z"/>',
        'empieza-desde-cero'=>'<path d="M5 20V4M5 5h12l-2.5 4L17 13H5"/>',
        'finanzas-personales'=>'<path d="M4 8a3 3 0 0 1 3-3h10v3M4 8v9a3 3 0 0 0 3 3h13V8zM16 14h.01"/>',
        'mercados'=>'<path d="M6 4v16M12 3v14M18 7v14M4 8h4v7H4zM10 6h4v7h-4zM16 11h4v6h-4z"/>',
        'copy-trading'=>'<path d="M9 9h11v11H9zM15 9V4H4v11h5"/>',
        'brokers-y-seguridad'=>'<path d="M12 3l8 3v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5"/>',
        'auren-fx'=>'<path d="M12 3l2.6 5.7 6.2.7-4.6 4.2 1.3 6.100L12 16.6 6.5 19.700l1.3-6.100L3.2 9.400l6.2-.7z"/>',
        'noticias'=>'<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7.5 9H13M7.5 12.500H13M7.5 16H11"/>',
        'buscar'=>'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
        'reloj'=>'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.500V12l3 2"/>',
        'flecha'=>'<path d="M5 12h14M13 6l6 6-6 6"/>',
        'enlace'=>'<path d="M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.700L12 7M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.700L12 17"/>',
    );
    return '<svg class="ab-i" viewBox="0 0 24 24" aria-hidden="true">'.($i[$slug] ?? '<path d="M4 6h16M4 12h16M4 18h10"/>').'</svg>';
}
function auren_blog_minutes($post=null) {
    $t=wp_strip_all_tags(strip_shortcodes(preg_replace('/<!--.*?-->/s','',get_post_field('post_content',$post))));
    return max(1,(int)ceil(count(preg_split('/\s+/u',trim($t)))/210));
}
function auren_blog_cat($post=null) {
    $id=get_post($post)->ID; $main=(int)get_post_meta($id,'rank_math_primary_category',true); $all=get_the_category($id);
    foreach($all as $c){ if($c->term_id===$main){ return $c; } }
    return $all[0] ?? null;
}
function auren_blog_card($post,$type='normal') {
    $c=auren_blog_cat($post); $big=$type==='grande';
    $h=$big || $type==='lado' ? 'h2' : 'h3';
    echo '<article class="ab-card ab-card--'.esc_attr($type).'"><div class="ab-card__foto">';
    echo get_the_post_thumbnail($post,$big ? 'large' : 'medium_large',array('loading'=>$big ? 'eager' : 'lazy','fetchpriority'=>$big ? 'high' : 'auto','sizes'=>$big ? '(max-width:900px) 94vw, 860px' : '(max-width:700px) 94vw, 420px'));
    echo '</div><div class="ab-card__txt">';
    if($c){ echo '<a class="ab-cat" href="'.esc_url(get_category_link($c)).'">'.auren_blog_icon($c->slug).esc_html($c->name).'</a>'; }
    echo "<$h class=\"ab-card__t\"><a href=\"".esc_url(get_permalink($post)).'">'.esc_html(get_the_title($post))."</a></$h>";
    if($type!=='mini'){ echo '<p class="ab-card__d">'.esc_html(get_the_excerpt($post)).'</p>'; }
    echo '<div class="ab-meta"><span>'.auren_blog_icon('reloj').auren_blog_minutes($post).' min</span><time datetime="'.esc_attr(get_the_date('c',$post)).'">'.esc_html(get_the_date('j M Y',$post)).'</time></div></div></article>';
}
function auren_blog_chips() {
    $now=is_category() ? get_queried_object_id() : 0;
    echo '<nav class="ab-chips" aria-label="Categorías del blog"><div class="ab-chips__fila">';
    printf('<a href="%s"%s>%sTodos</a>',esc_url(auren_blog_url()),$now || is_tag() ? '' : ' aria-current="page"',auren_blog_icon('todos'));
    $order=array_flip(array('empieza-desde-cero','finanzas-personales','mercados','copy-trading','brokers-y-seguridad','auren-fx','noticias'));
    $cats=get_categories(array('hide_empty'=>true));
    usort($cats,static fn($a,$b)=>($order[$a->slug] ?? 99)<=>($order[$b->slug] ?? 99));
    foreach($cats as $c){ printf('<a href="%s"%s>%s%s<small>%d</small></a>',esc_url(get_category_link($c)),$now===$c->term_id ? ' aria-current="page"' : '',auren_blog_icon($c->slug),esc_html($c->name),$c->count); }
    echo '</div></nav>';
}
/** Beginner path: edited in Apariencia > Menús, menu "Blog: ruta para empezar". */
function auren_blog_path() { return array_values(array_filter(wp_get_nav_menu_items('blog-ruta-para-empezar') ?: array(),static fn($i)=>$i->object==='post' && get_post_status($i->object_id)==='publish')); }
function auren_blog_cta() {
    $in=is_user_logged_in();
    echo '<aside class="ab-cta"><div><h2>'.($in ? 'Lleva esto a la práctica' : 'Aprende con un orden, no a saltos').'</h2><p>'.($in ? 'Sigue tu ruta, resuelve dudas en la comunidad y retoma tus clases donde te quedaste.' : 'Crea tu cuenta, sigue la ruta desde lo más básico y resuelve tus dudas con la comunidad de Auren FX.').'</p></div><a class="ab-btn" href="'.esc_url(home_url($in ? '/panel-de-estudiantes/' : '/register/')).'">'.($in ? 'Ir a mi panel' : 'Crear mi cuenta').auren_blog_icon('flecha').'</a></aside>';
}

/** Ids on headings feed the table of contents. Returns [html, items]. */
function auren_blog_toc($html) {
    $items=array(); $seen=array();
    $html=preg_replace_callback('#<h2([^>]*)>(.*?)</h2>#s',static function($m) use(&$items,&$seen) {
        $t=trim(html_entity_decode(wp_strip_all_tags($m[2]),ENT_QUOTES,'UTF-8')); if($t===''){ return $m[0]; }
        if(preg_match('/\bid="([^"]+)"/',$m[1],$x)){ $id=$x[1]; $attr=$m[1]; }
        else{ $id=sanitize_title($t); $n=$seen[$id]=($seen[$id] ?? 0)+1; if($n>1){ $id.='-'.$n; } $attr=$m[1].' id="'.esc_attr($id).'"'; }
        $items[]=array($id,$t); return '<h2'.$attr.'>'.$m[2].'</h2>';
    },$html);
    return array($html,$items);
}

/** Sample comments were left by the team to try the design; they are kept in the dashboard but not shown as if they were readers. */
add_filter('comments_array',static function($list) { return auren_blog_is_post() ? array_values(array_filter($list,static fn($c)=>$c->comment_type==='comment' && !str_contains($c->comment_content,'[Comentario de muestra') && !str_contains($c->comment_author,'Usuario de muestra'))) : $list; });

add_filter('comments_template',static fn($f)=>auren_blog_is_post() ? __DIR__.'/plantillas/comentarios.php' : $f,99);

require __DIR__.'/buscadores.php';

/* ---------- Compound interest calculator: [auren_interes_compuesto] ---------- */
add_shortcode('auren_interes_compuesto',static function() {
    $f=static fn($n,$l,$v,$min,$max,$st,$pre,$suf)=>'<label class="ab-calc__c"><span>'.$l.'</span><output data-de="'.$n.'"></output><input type="range" name="'.$n.'" value="'.$v.'" min="'.$min.'" max="'.$max.'" step="'.$st.'" data-pre="'.$pre.'" data-suf="'.$suf.'"></label>';
    return '<form class="ab-calc" data-ab-calc aria-label="Calculadora de interés compuesto"><div class="ab-calc__in">'
        .$f('capital','Empiezas con',10000,0,200000,1000,'$','').$f('aporte','Aportas cada mes',1000,0,20000,250,'$','').$f('tasa','Rendimiento anual',8,1,20,.5,'','%').$f('anos','Durante',20,1,40,1,'',' años')
        .'</div><div class="ab-calc__out" aria-live="polite"><span>Tendrías</span><strong data-r="total">$0</strong><svg viewBox="0 0 400 190" preserveAspectRatio="none" aria-hidden="true"><path data-r="area"/><path data-r="base"/><path data-r="linea"/></svg><dl><div><dt>Lo que pusiste</dt><dd data-r="puesto"></dd></div><div><dt>Lo que creció</dt><dd data-r="crecio"></dd></div></dl></div></form>';
});

if(defined('WP_CLI') && WP_CLI){ require __DIR__.'/cargar.php'; }
