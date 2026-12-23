<?php
/**
 * Plugin Name: Auren Inicio
 * Description: Scroll suave, animaciones y carruseles para las páginas de Auren hechas en Elementor. El contenido se edita en Elementor.
 * Version: 1.1.1
 * Requires PHP: 8.1
 * License: GPL-2.0-or-later
 */
defined('ABSPATH') || exit;
define('AUREN_INICIO_VERSION','1.1.1');

/** Only pages flagged with the _auren_landing field are affected. */
function auren_inicio_is_landing() {
    $id=is_singular() ? get_queried_object_id() : 0;
    return $id && get_post_meta($id,'_auren_landing',true)==='1';
}

/** Signed-in people see the page inside the community: BuddyBoss header and side panel. The Elementor editor always shows the whole page. */
function auren_inicio_in_site() {
    if(!is_user_logged_in() || !auren_inicio_is_landing()){ return false; }
    return !isset($_GET['elementor-preview']) && defined('ELEMENTOR_PATH') && is_readable(ELEMENTOR_PATH.'modules/page-templates/templates/header-footer.php');
}

/** Runs after Elementor (11): same content, printed between the theme header and footer. */
add_filter('template_include',static function($template) {
    return auren_inicio_in_site() ? ELEMENTOR_PATH.'modules/page-templates/templates/header-footer.php' : $template;
},99);

/** Elementor would store one copy of the page for everybody; this page differs for visitors and members. */
add_filter('pre_option_elementor_element_cache_ttl',static function($value) {
    return did_action('wp') && auren_inicio_is_landing() ? 'disable' : $value;
});

/** The page's own top bar and menu are for visitors only. They are found by class, so they can be renamed or moved. */
add_filter('elementor/frontend/container/should_render',static function($render,$element) {
    if(!$render || !auren_inicio_in_site()){ return $render; }
    $data=$element->get_raw_data();
    $classes=' '.($data['settings']['css_classes'] ?? '').' ';
    foreach($data['elements'] ?? array() as $child){ if(str_contains(' '.($child['settings']['css_classes'] ?? '').' ',' au-barra ')){ $classes.='au-barra '; } }
    return !str_contains($classes,' au-nav ') && !str_contains($classes,' au-barra ');
},10,2);

/** Private link: lets the owner see an unpublished landing page on any device. */
function auren_inicio_preview_ok() {
    $key=(string)get_option('auren_inicio_key','');
    $given=isset($_GET['vista']) && is_string($_GET['vista']) ? sanitize_text_field(wp_unslash($_GET['vista'])) : '';
    return strlen($key)>=24 && $given!=='' && hash_equals($key,$given);
}

register_activation_hook(__FILE__,static function() {
    if(!get_option('auren_inicio_key')){ add_option('auren_inicio_key',wp_generate_password(32,false),'',false); }
});

add_filter('posts_results',static function($posts,$query) {
    if(is_admin() || !$query->is_main_query() || count($posts)!==1 || !auren_inicio_preview_ok()){ return $posts; }
    $post=$posts[0];
    if($post->post_type==='page' && $post->post_status==='draft' && get_post_meta($post->ID,'_auren_landing',true)==='1'){
        $post->post_status='publish'; // In memory only, for this request.
        add_filter('comments_open','__return_false');
        nocache_headers();
        header('X-Robots-Tag: noindex, nofollow');
        header('Referrer-Policy: same-origin');
        if(!defined('DONOTCACHEPAGE')){ define('DONOTCACHEPAGE',true); }
    }
    return $posts;
},10,2);
add_filter('redirect_canonical',static function($url){ return auren_inicio_preview_ok() ? false : $url; });

add_filter('display_post_states',static function($states,$post) {
    if(get_post_meta($post->ID,'_auren_landing',true)==='1'){ $states['auren']='Diseño Auren'; }
    return $states;
},10,2);

/** "Vista privada" under the page title: a link to open the draft on a phone without signing in. */
add_filter('page_row_actions',static function($actions,$post) {
    $key=(string)get_option('auren_inicio_key','');
    if($key!=='' && $post->post_status==='draft' && current_user_can('edit_post',$post->ID) && get_post_meta($post->ID,'_auren_landing',true)==='1'){
        $url=add_query_arg(array('page_id'=>$post->ID,'vista'=>$key),home_url('/'));
        $actions['auren_vista']='<a href="'.esc_url($url).'" target="_blank" rel="noopener">Vista privada</a>';
    }
    return $actions;
},10,2);

add_filter('body_class',static function($classes) {
    if(auren_inicio_is_landing()){ $classes[]='auren-inicio'; }
    if(auren_inicio_in_site()){
        $classes=array_diff($classes,array('page-template-elementor_canvas'));
        $classes[]='auren-en-sitio';
    }
    return $classes;
});

add_action('wp_head',static function() {
    if(auren_inicio_is_landing()){ echo '<meta name="theme-color" content="#00030a"><script>document.documentElement.classList.add("au-js")</script>'; }
},1);

add_action('wp_enqueue_scripts',static function() {
    if(!auren_inicio_is_landing()){ return; }
    $u=plugins_url('assets/',__FILE__);
    wp_enqueue_style('auren-inicio',$u.'inicio.css',array(),AUREN_INICIO_VERSION);
    wp_enqueue_script('auren-lenis',$u.'lenis.min.js',array(),'1.3.32',true);
    wp_enqueue_script('auren-inicio',$u.'inicio.js',array('auren-lenis'),AUREN_INICIO_VERSION,true);
},50);

/** The theme and community styles would override what is set in Elementor, so they stay out of this page. */
function auren_inicio_clean_styles() {
    if(!auren_inicio_is_landing() || auren_inicio_in_site()){ return; }
    foreach(wp_styles()->queue as $handle){
        if(!preg_match('/^(elementor|auren-|widget-|e-|swiper|google-fonts|admin-bar|dashicons|editor|font-awesome|cookie)/',$handle)){ wp_dequeue_style($handle); }
    }
}
add_action('wp_print_styles','auren_inicio_clean_styles',9999);
add_action('wp_print_footer_scripts','auren_inicio_clean_styles',1);

/**
 * wp auren-inicio cargar <id> [--reemplazar]
 * Carga el diseño de plantilla.php en una página marcada como diseño Auren, con el guardado de Elementor.
 * Sin --reemplazar nunca toca una página que ya tenga contenido.
 */
if ( defined( 'WP_CLI' ) && WP_CLI ) {
	WP_CLI::add_command( 'auren-inicio cargar', function ( $args, $opts ) {
		$id   = absint( $args[0] ?? 0 );
		$file = __DIR__ . '/plantilla.php';
		if ( ! in_array( get_post_type( $id ), array( 'page', 'post' ), true ) || '1' !== get_post_meta( $id, '_auren_landing', true ) ) {
			WP_CLI::error( 'La página no está marcada como diseño Auren.' );
		}
		if ( ! class_exists( '\Elementor\Plugin' ) || ! is_readable( $file ) ) {
			WP_CLI::error( 'Falta Elementor o plantilla.php.' );
		}
		$doc = \Elementor\Plugin::$instance->documents->get( $id, false );
		if ( $doc->get_elements_data() && empty( $opts['reemplazar'] ) ) {
			WP_CLI::error( 'La página ya tiene contenido. No se cambió nada.' );
		}
		$data = json_decode( include $file, true );
		if ( ! is_array( $data ) || ! $data ) {
			WP_CLI::error( 'La plantilla no es válida.' );
		}
		$user = get_user_by( 'id', (int) get_post_field( 'post_author', $id ) );
		wp_set_current_user( $user ? $user->ID : 0 );
		if ( ! $doc->save( array( 'elements' => $data, 'settings' => array( 'background_background' => 'classic', 'background_color' => '#00030A' ) ) ) ) {
			WP_CLI::error( 'Elementor no pudo guardar la página.' );
		}
		WP_CLI::success( count( $doc->get_elements_data() ) . ' secciones cargadas. Estado: ' . get_post_status( $id ) );
	} );

	/** wp auren-inicio planes: writes the current free and paid plans on the home page, touching only those texts. */
	WP_CLI::add_command( 'auren-inicio planes', function () {
		$doc = \Elementor\Plugin::$instance->documents->get( (int) get_option( 'page_on_front' ), false );
		$user = get_user_by( 'id', (int) get_post_field( 'post_author', $doc->get_main_id() ) );
		wp_set_current_user( $user ? $user->ID : 0 );
		$paid = array( 'Curso de trading desde cero', 'Curso de Bitcoin y criptomonedas', 'Seguimiento de tu avance' );
		$set  = array(
			'36f03f2' => array( 'title' => 'ENTRA A AUREN' ),
			'9337138' => array( 'editor' => '<p>Registrarte es gratis. Los cursos van con la membresía.</p>' ),
			'02e987c' => array( 'title' => 'Comunidad' ),
			'092ebe3' => array( 'icon_list' => array( 'Red social de Auren', 'Grupos y foros', 'Curso de bienvenida' ) ),
			'443f39d' => array( 'icon_list' => $paid ),
			'a6639da' => array( 'text' => 'Registrarme gratis' ),
			'747e99d' => array( 'title' => 'Membresía' ),
			'2623bcd' => array( 'editor' => '<p>10 USD/mes</p>' ),
			'effd39c' => array( 'icon_list' => array_merge( array( 'Todo lo de Comunidad' ), $paid ) ),
			'f219215' => array( 'text' => 'Quiero los cursos' ),
		);
		$done = 0;
		$walk = function ( $els ) use ( &$walk, $set, &$done ) {
			foreach ( $els as &$el ) {
				foreach ( $set[ $el['id'] ] ?? array() as $key => $value ) {
					if ( 'icon_list' === $key ) {
						$rows = array();
						foreach ( $value as $i => $text ) { $rows[] = array_merge( $el['settings']['icon_list'][0], array( 'text' => $text, '_id' => substr( md5( $el['id'] . $i ), 0, 7 ) ) ); }
						$value = $rows;
					}
					$el['settings'][ $key ] = $value;
					$done++;
				}
				if ( ! empty( $el['elements'] ) ) { $el['elements'] = $walk( $el['elements'] ); }
			}
			return $els;
		};
		$data = $walk( $doc->get_elements_data() );
		if ( count( $set ) !== $done ) { WP_CLI::error( "Solo encontré $done de " . count( $set ) . ' textos; no guardé nada.' ); }
		if ( ! $doc->save( array( 'elements' => $data ) ) ) { WP_CLI::error( 'Elementor no pudo guardar la página.' ); }
		WP_CLI::success( 'Planes actualizados.' );
	} );

	/** wp auren-inicio html <id> [--usuario=<id>]: the page as a visitor would get it, compressed, to review a draft. */
	WP_CLI::add_command( 'auren-inicio html', function ( $args, $opts ) {
		$id = absint( $args[0] ?? 0 );
		if ( ! in_array( get_post_type( $id ), array( 'page', 'post' ), true ) || ( 'publish' !== get_post_status( $id ) && '1' !== get_post_meta( $id, '_auren_landing', true ) ) ) {
			WP_CLI::error( 'Solo páginas publicadas o el borrador del diseño Auren.' );
		}
		wp_set_current_user( absint( $opts['usuario'] ?? 0 ) );
		add_filter( 'posts_results', function ( $posts ) use ( $id ) {
			foreach ( $posts as $post ) {
				if ( (int) $post->ID === $id ) { $post->post_status = 'publish'; }
			}
			return $posts;
		} );
		remove_all_actions( 'template_redirect' );
		defined( 'WP_USE_THEMES' ) || define( 'WP_USE_THEMES', true );
		$_SERVER['REQUEST_METHOD'] = 'GET';
		$_SERVER['REQUEST_URI']    = '/?page_id=' . $id;
		$_GET = array( 'page_id' => (string) $id );
		ob_start();
		wp( 'post' === get_post_type( $id ) ? array( 'p' => $id ) : array( 'page_id' => $id ) );
		\Elementor\Plugin::$instance->frontend->init();
		include ABSPATH . WPINC . '/template-loader.php';
		WP_CLI::line( 'GZ:' . base64_encode( gzencode( ob_get_clean(), 9 ) ) );
	} );
}
