<?php
defined('ABSPATH') || exit;
get_header();
global $wp_query;
$s=auren_blog_search(); $page=max(1,(int)get_query_var('paged')); $cover=is_home() && $s==='' && $page===1; $posts=$wp_query->posts; $path=$cover ? auren_blog_path() : array();
if($s!==''){ $title='Resultados para “'.$s.'”'; $text=$wp_query->found_posts ? '' : 'No encontramos artículos con esas palabras. Prueba con otra o elige una categoría.'; }
elseif(is_home()){ $title='Blog de trading e inversiones, sin palabras raras'; $text='Guías cortas y honestas para entender el dinero, elegir con quién operar y no caer en trampas.'; }
elseif(is_category() || is_tag()){ $title=single_term_title('',false); $text=wp_strip_all_tags(term_description()); }
else{ $title=wp_strip_all_tags(get_the_archive_title()); $text=''; }
?>
<main id="main" class="ab ab-lista<?php echo $cover ? ' ab-lista--portada' : ''; ?>">
  <header class="ab-hero">
    <div class="ab-hero__txt">
      <?php if(!is_home() || $s!==''){ ?><nav class="ab-migas" aria-label="Ruta de navegación"><a href="<?php echo esc_url(home_url('/')); ?>">Inicio</a><span>/</span><a href="<?php echo esc_url(auren_blog_url()); ?>">Blog</a></nav><?php } ?>
      <h1><?php echo esc_html($title.($page>1 ? ' · página '.$page : '')); ?></h1>
      <?php if($text){ ?><p><?php echo esc_html($text); ?></p><?php } ?>
    </div>
    <form class="ab-buscar" role="search" action="<?php echo esc_url(auren_blog_url()); ?>"><label class="screen-reader-text" for="ab-buscar">Buscar en el blog</label><?php echo auren_blog_icon('buscar'); ?><input id="ab-buscar" type="search" name="buscar" value="<?php echo esc_attr($s); ?>" placeholder="Busca un tema" maxlength="80"><button type="submit">Buscar</button></form>
  </header>
  <?php auren_blog_chips(); ?>

  <?php if($cover && count($posts)>=3){ $top=array_splice($posts,0,3); ?>
  <section class="ab-top" aria-label="Destacados"><?php auren_blog_card($top[0],'grande'); ?><div class="ab-top__lado"><?php auren_blog_card($top[1],'lado'); auren_blog_card($top[2],'lado'); ?></div></section>
  <?php } ?>

  <?php if($path){ ?>
  <section class="ab-ruta" aria-labelledby="ab-ruta">
    <div class="ab-ruta__cab"><h2 id="ab-ruta">¿Empiezas de cero? Lee esto en orden</h2><p><?php echo count($path); ?> artículos, <?php echo array_sum(array_map(static fn($i)=>auren_blog_minutes($i->object_id),$path)); ?> minutos en total.</p></div>
    <ol><?php foreach($path as $i){ ?><li data-id="<?php echo (int)$i->object_id; ?>"><a href="<?php echo esc_url(get_permalink($i->object_id)); ?>"><b></b><span><?php echo esc_html($i->title); ?></span><small><?php echo auren_blog_minutes($i->object_id); ?> min</small></a></li><?php } ?></ol>
  </section>
  <?php } ?>

  <?php if($posts){ ?>
  <section class="ab-todos" aria-label="Artículos">
    <?php if($cover){ ?><h2 class="ab-h2">Más artículos</h2><?php } ?>
    <div class="ab-grid"><?php foreach($posts as $p){ auren_blog_card($p); } ?></div>
  </section>
  <?php echo paginate_links(array('type'=>'plain','prev_text'=>'Anterior','next_text'=>'Siguiente','mid_size'=>1)) ? '<nav class="ab-pag" aria-label="Páginas">'.paginate_links(array('prev_text'=>'Anterior','next_text'=>'Siguiente','mid_size'=>1)).'</nav>' : ''; ?>
  <?php } ?>
  <?php auren_blog_cta(); ?>
</main>
<?php get_footer();
