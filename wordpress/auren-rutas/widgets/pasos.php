<?php
defined('ABSPATH') || exit;
class Auren_Rutas_Pasos extends \Elementor\Widget_Base {
    private const TXT=array(
        'curso'=>array('Mira el curso cero','Son clases cortas y gratis. Te explican cómo funciona Auren, qué es el trading y qué es un bróker.','Ir al curso','/ir/curso/'),
        'camino'=>array('Elige tu camino','Escoge por dónde quieres empezar. Puedes cambiarlo cuando quieras.','',''),
        'cuenta'=>array('Abre tu cuenta','La abres a tu nombre y tú conservas el acceso. Auren nunca recibe tu dinero.','',''),
        'equipo'=>array('Deja listas tus herramientas','Instala MetaTrader en tu teléfono y en tu computadora, y crea tu cuenta de TradingView.','Preparar mis herramientas','/empieza-a-operar/'),
        'comunidad'=>array('Preséntate en la comunidad','Sube tu foto y publica tu primer mensaje: quién eres y qué quieres aprender.','Ir a la comunidad','/news-feed/'));
    public function get_name() { return 'auren_pasos'; }
    public function get_title() { return 'Primeros pasos (con avance)'; }
    public function get_icon() { return 'eicon-checkbox'; }
    public function get_categories() { return array('auren'); }
    protected function register_controls() {
        $n=0; $T=\Elementor\Controls_Manager::TEXT;
        foreach(self::TXT as $k=>$d){
            $this->start_controls_section('s_'.$k,array('label'=>'Paso '.(++$n)));
            $this->add_control($k.'_t',array('label'=>'Título','type'=>$T,'label_block'=>true,'default'=>$d[0]));
            $this->add_control($k.'_d',array('label'=>'Texto','type'=>\Elementor\Controls_Manager::TEXTAREA,'default'=>$d[1]));
            if($d[2]){ $this->add_control($k.'_b',array('label'=>'Botón','type'=>$T,'default'=>$d[2])); $this->add_control($k.'_u',array('label'=>'Enlace','type'=>$T,'label_block'=>true,'default'=>$d[3])); }
            $this->end_controls_section();
        }
    }
    protected function render() {
        $s=$this->get_settings_for_display(); $uid=get_current_user_id(); $e=$uid ? auren_pasos_state($uid) : array('hechos'=>array(),'camino'=>'','total'=>0,'vistas'=>0,'foto'=>false,'post'=>false);
        if($uid && !defined('WP_CLI') && !\Elementor\Plugin::$instance->editor->is_edit_mode()){ auren_pasos_reward($uid,$e); }
        $keys=array_keys(self::TXT); $done=count($e['hechos']); $next=current(array_diff($keys,$e['hechos'])); $n=0;
        printf('<div class="au-pasos" data-camino="%s"><div class="au-pasos__cab"><div class="au-pasos__barra" role="progressbar" aria-label="Tu avance" aria-valuemin="0" aria-valuemax="5" aria-valuenow="%d">%s</div><p aria-live="polite"><b data-hechos>%d</b> de 5 pasos</p></div><ol>',esc_attr($e['camino']),$done,str_repeat('<i></i>',5),$done);
        $cam=array('propio'=>array('Operar con mi dinero','Abres tu cuenta en {broker} y decides cada operación.'),'copy'=>array('Copiar una estrategia','Tu cuenta repite lo que hace otro trader.'),'fondeo'=>array('Buscar una cuenta de fondeo','Pasas una evaluación con reglas de riesgo.'));
        $cta=array('propio'=>array('Ver cómo hacer mi depósito','/tu-primer-deposito/'),'copy'=>array('Ver cómo conectarme','/copytrading/'),'fondeo'=>array('Ver cómo funciona el fondeo','/cuentas-de-fondeo/'));
        foreach($keys as $k){
            $n++; $ok=in_array($k,$e['hechos'],true);
            printf('<li class="au-paso%s%s" data-paso="%s"><span class="au-paso__n" aria-hidden="true"><b>%d</b>%s</span><div class="au-paso__c"><h3>%s%s</h3><p>%s</p>',$ok ? ' es-hecho' : '',$k===$next ? ' es-ahora' : '',$k,$n,auren_rutas_icon('ok'),esc_html($s[$k.'_t']),$ok ? '<span class="screen-reader-text"> (terminado)</span>' : '',esc_html($s[$k.'_d']));
            if($k==='curso' && $e['total'] && !$ok && $uid){ printf('<p class="au-paso__mini"><span style="--v:%d%%"></span>%d de %d clases</p>',round($e['vistas']/$e['total']*100),$e['vistas'],$e['total']); }
            if($k==='comunidad' && $uid && !$ok){ printf('<ul class="au-paso__lista"><li class="%s">Tu foto de perfil</li><li class="%s">Tu primera publicación</li></ul>',$e['foto'] ? 'es-hecho' : '',$e['post'] ? 'es-hecho' : ''); }
            if($k==='camino'){
                echo '<div class="au-caminos" role="radiogroup" aria-label="Elige tu camino">';
                foreach($cam as $c=>$t){ printf('<label><input type="radio" name="au-camino" value="%s"%s%s><span><b>%s</b>%s</span></label>',$c,checked($e['camino'],$c,false),disabled(!$uid,true,false),esc_html($t[0]),esc_html($t[1])); }
                echo '</div>';
            }
            echo '<div class="au-paso__pie">';
            if($k==='cuenta'){ foreach($cta as $c=>$t){ printf('<a class="au-boton" data-si="%s" href="%s"%s>%s%s</a>',$c,esc_url(home_url($t[1])),$c===($e['camino'] ?: 'propio') ? '' : ' hidden',esc_html($t[0]),auren_rutas_icon('flecha')); } }
            elseif(!empty($s[$k.'_u']) && !($ok && $k==='comunidad')){ $u=$s[$k.'_u']; if($k==='comunidad' && $uid && !$e['foto'] && $e['post'] && function_exists('bp_loggedin_user_domain')){ $u=bp_loggedin_user_domain().'profile/change-avatar/'; } printf('<a class="au-boton" href="%s">%s%s</a>',esc_url(str_starts_with($u,'/') ? home_url($u) : $u),esc_html($ok ? 'Volver a ver' : $s[$k.'_b']),auren_rutas_icon('flecha')); }
            if($uid && in_array($k,array('cuenta','equipo'),true)){ printf('<button type="button" class="au-hecho" aria-pressed="%s">%s<span>%s</span></button>',$ok ? 'true' : 'false',auren_rutas_icon('ok'),$ok ? 'Hecho' : 'Ya lo hice'); }
            if(AUREN_PASOS[$k]){ printf('<span class="au-credits">%s%d Credits</span>',$ok ? 'Ganaste ' : '+',AUREN_PASOS[$k]); }
            echo '</div></div></li>';
        }
        echo '</ol>';
        if(!$uid){ echo '<div class="au-pasos__entra"><p>Entra a tu cuenta para guardar tu avance y ganar Credits.</p><a class="au-boton au-boton--fuerte" href="'.esc_url(home_url('/register/')).'">Crear mi cuenta gratis</a><a class="au-liga" href="'.esc_url(wp_login_url(get_permalink())).'">Ya tengo cuenta</a></div>'; }
        printf('<div class="au-pasos__fin"%s><h3>Terminaste tus primeros pasos</h3><p>Ya tienes las bases y tu entorno listo. Sigue con los cursos y practica en demo antes de usar dinero real.</p><a class="au-boton" href="%s">Ver los cursos%s</a></div></div>',$done===5 ? '' : ' hidden',esc_url(home_url('/courses/')),auren_rutas_icon('flecha'));
    }
}
