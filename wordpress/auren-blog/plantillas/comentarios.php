<?php
defined('ABSPATH') || exit;
$list=$comments ?? array();
?>
<h2 class="ab-h2"><?php echo $list ? 'Comentarios' : '¿Te quedó una duda?'; ?></h2>
<?php if($list){ ?><ol><?php wp_list_comments(array('style'=>'ol','avatar_size'=>76,'format'=>'html5'),$list); ?></ol><?php } ?>
<?php if(is_user_logged_in()){
    comment_form(array('title_reply'=>'','title_reply_before'=>'<div class="screen-reader-text">','title_reply_after'=>'</div>','logged_in_as'=>'','label_submit'=>'Publicar','comment_field'=>'<p>Escríbela aquí. No compartas datos de tus cuentas ni contraseñas.</p><p><label class="screen-reader-text" for="comment">Comentario</label><textarea id="comment" name="comment" required maxlength="5000" placeholder="Escribe tu pregunta"></textarea></p>'));
}else{ ?>
<div class="ab-entrar"><p>Entra a tu cuenta para preguntar. Es gratis registrarse.</p><a href="<?php echo esc_url(wp_login_url(get_permalink().'#ab-comentarios')); ?>">Iniciar sesión</a></div>
<?php }
