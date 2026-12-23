<?php
defined('ABSPATH') || exit;
get_header();
the_post();
$id=get_the_ID(); $cat=auren_blog_cat();
[$html,$toc]=auren_blog_toc(apply_filters('the_content',get_the_content()));
$url=get_permalink(); $t=get_the_title(); $upd=get_the_modified_date('Y-m-d')>get_the_date('Y-m-d');
$rel=$cat ? get_posts(array('category'=>$cat->term_id,'post__not_in'=>array($id),'numberposts'=>3)) : array();
if(count($rel)<3){ $rel=array_merge($rel,get_posts(array('post__not_in'=>array_merge(array($id),wp_list_pluck($rel,'ID')),'numberposts'=>3-count($rel)))); }
$share=array('WhatsApp'=>array('https://wa.me/?text='.rawurlencode($t.' '.$url),'<path d="M4 20l1.300-4A8 8 0 1 1 8.200 19zM9 9.500c0 3 2.500 5.500 5.500 5.500l1-1.500-2-1-1 .8a5 5 0 0 1-1.800-1.800l.8-1-1-2z"/>'),'Facebook'=>array('https://www.facebook.com/sharer/sharer.php?u='.rawurlencode($url),'<path d="M14 21v-8h3l.500-3.500H14V7.500c0-1 .500-1.800 1.800-1.800h1.900V2.800c-3.700-.7-7 .3-7 4.200v2.500H8V13h2.700v8"/>'),'X'=>array('https://x.com/intent/post?text='.rawurlencode($t).'&url='.rawurlencode($url),'<path d="M4 4l16 16M20 4L4 20"/>'));
?>
<div class="ab-avance" aria-hidden="true"></div>
<main id="main" class="ab ab-art" data-id="<?php echo (int)$id; ?>">
 <article>
  <header class="ab-art__cab">
    <?php if(function_exists('rank_math_the_breadcrumbs')){ echo '<div class="ab-migas">'; rank_math_the_breadcrumbs(); echo '</div>'; } ?>
    <h1><?php the_title(); ?></h1>
    <?php if(has_excerpt()){ ?><p class="ab-art__sub"><?php echo esc_html(get_the_excerpt()); ?></p><?php } ?>
    <div class="ab-firma">
      <?php echo get_avatar(get_the_author_meta('ID'),88,'','',array('class'=>'ab-firma__foto')); ?>
      <div><strong><?php the_author(); ?></strong><span><time datetime="<?php echo esc_attr(get_the_date('c')); ?>"><?php echo esc_html(get_the_date('j \d\e F \d\e Y')); ?></time><?php if($upd){ ?> · Actualizado el <time datetime="<?php echo esc_attr(get_the_modified_date('c')); ?>"><?php echo esc_html(get_the_modified_date('j \d\e F \d\e Y')); ?></time><?php } ?> · <?php echo auren_blog_minutes(); ?> min de lectura</span></div>
    </div>
  </header>
  <?php if(has_post_thumbnail()){ ?><figure class="ab-art__foto"><?php the_post_thumbnail('1536x1536',array('loading'=>'eager','fetchpriority'=>'high','sizes'=>'(max-width:1240px) 96vw, 1180px')); ?></figure><?php } ?>
  <div class="ab-art__cols">
    <div class="ab-lat">
      <?php if(count($toc)>2){ ?>
      <details class="ab-toc" open><summary>En este artículo</summary><ol><?php foreach($toc as [$k,$x]){ ?><li><a href="#<?php echo esc_attr($k); ?>"><?php echo esc_html($x); ?></a></li><?php } ?></ol></details>
      <?php } ?>
      <div class="ab-comp"><span>Compartir</span><?php foreach($share as $n=>[$u,$svg]){ ?><a href="<?php echo esc_url($u); ?>" target="_blank" rel="noopener nofollow" aria-label="Compartir en <?php echo esc_attr($n); ?>"><svg class="ab-i" viewBox="0 0 24 24" aria-hidden="true"><?php echo $svg; // phpcs:ignore -- static markup above ?></svg></a><?php } ?><button type="button" data-ab-copiar="<?php echo esc_url($url); ?>" aria-label="Copiar enlace"><?php echo auren_blog_icon('enlace'); ?></button><i role="status"></i></div>
    </div>
    <div class="ab-txt"><?php echo $html; // phpcs:ignore -- already filtered by the_content ?>
      <p class="ab-aviso">Este contenido es educativo y no es una recomendación de inversión. Operar en los mercados implica riesgo y puedes perder tu dinero.</p>
      <?php $tags=get_the_tags(); if($tags){ ?><div class="ab-tags"><?php foreach($tags as $g){ ?><a href="<?php echo esc_url(get_tag_link($g)); ?>" rel="tag"><?php echo esc_html($g->name); ?></a><?php } ?></div><?php } ?>
    </div>
  </div>
 </article>
 <?php auren_blog_cta(); ?>
 <?php if($rel){ ?><section class="ab-todos" aria-labelledby="ab-rel"><h2 class="ab-h2" id="ab-rel">Sigue leyendo</h2><div class="ab-grid"><?php foreach($rel as $p){ auren_blog_card($p); } ?></div></section><?php } ?>
 <?php if(comments_open()){ ?><section class="ab-com" id="ab-comentarios"><?php comments_template(); ?></section><?php } ?>
</main>
<?php get_footer();
