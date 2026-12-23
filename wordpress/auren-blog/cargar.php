<?php
/** wp auren-blog cargar [--solo=slug,slug]: creates or updates categories, articles and SEO data from contenido/datos.json. */
defined('ABSPATH') || exit;
WP_CLI::add_command('auren-blog cargar',static function($args,$opts) {
    $d=json_decode((string)file_get_contents(__DIR__.'/contenido/datos.json'),true);
    if(!is_array($d) || empty($d['articulos'])){ WP_CLI::error('datos.json no es válido.'); }
    $only=array_filter(explode(',',$opts['solo'] ?? ''));
    $cat=array();
    foreach($d['categorias'] as $c){
        $t=get_term_by('slug',$c['slug'],'category') ?: ($c['id'] ? get_term($c['id'],'category') : null);
        $a=array('name'=>$c['nombre'],'slug'=>$c['slug'],'description'=>$c['desc']);
        $r=$t ? wp_update_term($t->term_id,'category',$a) : wp_insert_term($c['nombre'],'category',$a);
        if(is_wp_error($r)){ WP_CLI::error($c['slug'].': '.$r->get_error_message()); }
        $cat[$c['slug']]=(int)$r['term_id'];
        update_term_meta($r['term_id'],'rank_math_title',wp_slash($c['seo'])); update_term_meta($r['term_id'],'rank_math_description',wp_slash($c['seodesc']));
    }
    $n=0;
    foreach($d['articulos'] as $i=>$a){
        if($only && !in_array($a['slug'],$only,true)){ continue; }
        $old=$a['id'] ? get_post($a['id']) : get_page_by_path($a['slug'],OBJECT,'post');
        if($a['id'] && (!$old || $old->post_type!=='post')){ WP_CLI::warning('No existe la entrada '.$a['id']); continue; }
        $p=array('post_type'=>'post','post_name'=>$a['slug'],'post_content'=>$a['contenido'],'post_excerpt'=>$a['extracto'],'post_category'=>array($cat[$a['cat']]),'tags_input'=>$a['tags']);
        if(!empty($a['titulo'])){ $p['post_title']=$a['titulo']; }
        if($old){ $p['ID']=$old->ID; }
        else{ $p+=array('post_status'=>'publish','post_author'=>1,'comment_status'=>'open','post_date'=>wp_date('Y-m-d H:i:s',time()-60*(20+$i*7))); }
        $id=$old ? wp_update_post(wp_slash($p),true) : wp_insert_post(wp_slash($p),true);
        if(is_wp_error($id)){ WP_CLI::warning($a['slug'].': '.$id->get_error_message()); continue; }
        foreach(array('rank_math_title'=>$a['seo'],'rank_math_description'=>$a['desc'],'rank_math_focus_keyword'=>$a['clave'] ?? '') as $k=>$v){ if($v!==''){ update_post_meta($id,$k,wp_slash($v)); } }
        update_post_meta($id,'rank_math_primary_category',$cat[$a['cat']]);
        if(!empty($a['img'])){ set_post_thumbnail($id,$a['img']); update_post_meta($a['img'],'_wp_attachment_image_alt',wp_slash($a['alt'])); }
        elseif(($t=(int)get_post_thumbnail_id($id)) && !get_post_meta($t,'_wp_attachment_image_alt',true)){ update_post_meta($t,'_wp_attachment_image_alt',wp_slash(get_the_title($id))); }
        $same=get_post_field('post_content',$id)===$a['contenido'];
        WP_CLI::log($id.' '.get_post_field('post_name',$id).($same ? '' : '  (WordPress ajustó el contenido)')); $n++;
    }
    if(!$only){
        $name='Blog: ruta para empezar'; $m=wp_get_nav_menu_object('blog-ruta-para-empezar'); $mid=$m ? $m->term_id : wp_create_nav_menu($name);
        if(!is_wp_error($mid) && !wp_get_nav_menu_items($mid)){
            foreach($d['ruta'] as $k=>$slug){ if($p=get_page_by_path($slug,OBJECT,'post')){ wp_update_nav_menu_item($mid,0,array('menu-item-object-id'=>$p->ID,'menu-item-object'=>'post','menu-item-type'=>'post_type','menu-item-status'=>'publish','menu-item-position'=>$k+1)); } }
        }
    }
    if(!get_option('sticky_posts') && ($p=get_page_by_path('como-empezar-a-invertir-desde-cero',OBJECT,'post'))){ stick_post($p->ID); }
    WP_CLI::success($n.' artículos listos.');
});

/** wp auren-blog seo: completes Rank Math settings. Existing texts are kept; only empty fields are filled. */
WP_CLI::add_command('auren-blog seo',static function() {
    $fill=static function($name,$set,$force=array()) { $o=(array)get_option($name,array()); foreach($set as $k=>$v){ if(empty($o[$k])){ $o[$k]=$v; WP_CLI::log($name.' '.$k); } } foreach($force as $k=>$v){ if(($o[$k] ?? null)!==$v){ $o[$k]=$v; WP_CLI::log($name.' '.$k.'='.(is_array($v) ? implode(',',$v) : $v)); } } update_option($name,$o); };
    $logo=1698; $img=(int)get_post_thumbnail_id(get_page_by_path('que-es-auren-fx',OBJECT,'post'));
    $fill('rank-math-options-titles',array('knowledgegraph_logo'=>wp_get_attachment_url($logo),'knowledgegraph_logo_id'=>$logo,'open_graph_image'=>wp_get_attachment_url($img),'open_graph_image_id'=>$img),array('tax_post_tag_custom_robots'=>'on','tax_post_tag_robots'=>array('noindex'),'tax_category_title'=>'%term% %page% %sep% %sitename%'));
    $fill('rank-math-options-general',array(),array('breadcrumbs'=>'on','breadcrumbs_blog_page'=>'on','breadcrumbs_separator'=>'/'));
    $fill('rank-math-options-sitemap',array(),array_fill_keys(array('pt_reply_sitemap','pt_e-floating-buttons_sitemap','pt_sfwd-lessons_sitemap','pt_sfwd-topic_sitemap','pt_sfwd-quiz_sitemap','pt_ld-exam_sitemap','pt_sfwd-certificates_sitemap','pt_sfwd-essays_sitemap','pt_sfwd-assignment_sitemap'),'off')+array('include_featured_image'=>'on')+array_fill_keys(array('pt_forum_sitemap','pt_topic_sitemap','pt_logros_sitemap','pt_rangos_sitemap'),'off'));
    $fill('rank-math-options-titles',array('website_alternate_name'=>'AurenFX','organization_description'=>'Academia y comunidad de trading en español para aprender desde cero.','social_additional_profiles'=>'https://t.me/Aurenacademy','twitter_author_names'=>'auren_fx','pt_sfwd-courses_archive_description'=>'Cursos de trading en español de Auren FX: fundamentos, criptomonedas y práctica paso a paso para empezar desde cero.'));
    $blog=(int)get_option('page_for_posts'); $home=(int)get_option('page_on_front');
    foreach(array(array($blog,'rank_math_title','Blog de trading e inversiones para empezar desde cero'),array($blog,'rank_math_description','Guías fáciles de trading, inversión, copy trading y brokers para México. Aprende a cuidar tu dinero, elegir con quién operar y evitar fraudes.'),array($blog,'rank_math_focus_keyword','blog de trading'),
        array($home,'rank_math_title','Auren FX: aprende trading desde cero con comunidad'),array($home,'rank_math_description','Academia y comunidad de trading en español. Aprende desde cero con clases, sesiones en vivo y una ruta clara para entender el mercado y el riesgo.')) as [$id,$k,$v]){ if($id && !get_post_meta($id,$k,true)){ update_post_meta($id,$k,$v); WP_CLI::log($id.' '.$k); } }
    foreach(array('carrito','cart','finalizar-compra','checkout','mi-cuenta','escritorio','activate','moderation') as $s){ $p=get_page_by_path($s); if($p && !get_post_meta($p->ID,'rank_math_robots',true)){ update_post_meta($p->ID,'rank_math_robots',array('noindex')); WP_CLI::log($s.' noindex'); } }
    if(class_exists('\\RankMath\\Sitemap\\Cache')){ \RankMath\Sitemap\Cache::invalidate_storage(); }
    flush_rewrite_rules(false);
    WP_CLI::success('SEO completo.');
});
