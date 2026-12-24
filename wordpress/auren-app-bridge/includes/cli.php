<?php
defined('ABSPATH') || exit;
/** wp auren-app leer <ruta> --usuario=<id> [--page=N]: what the app receives for that account. Reading only. */
WP_CLI::add_command('auren-app leer',function($args,$opts) {
    $_SERVER['HTTPS']='on'; // The console has no transport of its own.
    wp_set_current_user(absint($opts['usuario'] ?? 0));
    $r=new WP_REST_Request('GET','/auren/v1'.$args[0]); unset($opts['usuario']);
    foreach($opts as $k=>$v){ $r->set_param($k,$v); }
    $x=rest_do_request($r);
    WP_CLI::line($x->get_status().' GZ:'.base64_encode(gzencode(wp_json_encode($x->get_data()),9)));
});
/** wp auren-app guardar <ruta> --usuario=<id> --datos=<json en base64>: tests a write. Sample accounts only, never a real member. */
WP_CLI::add_command('auren-app guardar',function($args,$opts) {
    $u=get_userdata(absint($opts['usuario'] ?? 0));
    if(!$u || !str_starts_with($u->user_login,'muestra')){WP_CLI::error('Solo con cuentas de muestra.');}
    $_SERVER['HTTPS']='on'; wp_set_current_user($u->ID);
    $r=new WP_REST_Request('POST','/auren/v1'.$args[0]);
    foreach((array)json_decode((string)base64_decode($opts['datos'] ?? ''),true) as $k=>$v){ $r->set_param($k,$v); }
    $x=rest_do_request($r);WP_CLI::line($x->get_status().' '.wp_json_encode($x->get_data()));
});
