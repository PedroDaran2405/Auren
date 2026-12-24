<?php
defined('ABSPATH') || exit;

// BuddyBoss private REST mode must allow the two public authorization steps.
// Exact routes only: consent still requires WordPress login and exchange requires PKCE.
add_filter('bb_exclude_endpoints_from_restriction', function ($routes) {
    return array_values(array_unique(array_merge((array)$routes, array('/auren/v1/auth/start','/auren/v1/auth/exchange','/auren/v1/registration'))));
});

/** A phone session lasts 30 days and renews with use. It can be revoked from the profile or from the WordPress user screen. */
const AUREN_APP_SESSION=30*DAY_IN_SECONDS;
function auren_app_renew_session() {
    $pair=auren_app_bearer(); if(!$pair || auren_app_validate_session()!==get_current_user_id()){ return null; }
    $m=WP_Session_Tokens::get_instance($pair[0]); $s=$m->get($pair[1]); $left=(int)$s['expiration']-time();
    if($left<AUREN_APP_SESSION-DAY_IN_SECONDS){ $s['expiration']=time()+AUREN_APP_SESSION; $m->update($pair[1],$s); }
    return (int)$s['expiration'];
}

function auren_app_secure_transport() {
    return is_ssl() || ('local' === wp_get_environment_type());
}

function auren_app_is_route() {
    $route = isset($_GET['rest_route']) ? (string) $_GET['rest_route'] : '';
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH);
    return str_starts_with($route, '/auren/v1/') || str_contains((string) $path, '/wp-json/auren/v1/');
}

function auren_app_bearer() {
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
    if (!preg_match('/^Bearer ([1-9][0-9]*)\.([A-Za-z0-9]{43})$/D', $header, $m)) { return null; }
    return array((int) $m[1], $m[2]);
}

function auren_app_validate_session() {
    $pair = auren_app_bearer();
    if (!$pair || !auren_app_secure_transport()) { return false; }
    $session = WP_Session_Tokens::get_instance($pair[0])->get($pair[1]);
    return $session && !empty($session['auren_app']) && get_user_by('id', $pair[0]) ? $pair[0] : false;
}

add_filter('determine_current_user', function ($user_id) {
    if (!auren_app_is_route() || empty($_SERVER['HTTP_AUTHORIZATION'])) { return $user_id; }
    return auren_app_validate_session() ?: 0;
}, 30);

// Runs before core cookie authentication, which otherwise resets users without a REST nonce.
add_filter('rest_authentication_errors', function ($result) {
    if ($result || !auren_app_is_route() || empty($_SERVER['HTTP_AUTHORIZATION'])) { return $result; }
    $uid = auren_app_validate_session();
    if (!$uid) { return auren_app_error('session_expired', 'Tu sesión terminó. Vuelve a entrar.', 401); }
    wp_set_current_user($uid);
    return true;
}, 90);

function auren_app_permission() {
    if (!auren_app_secure_transport()) { return auren_app_error('https_required', 'Se requiere una conexión segura.', 503); }
    return auren_app_user_access(get_current_user_id());
}

function auren_app_user_access($uid) {
    if(!$uid){return auren_app_error('login_required', 'Inicia sesión para continuar.', 401);}
    if(!get_userdata($uid) || !user_can($uid,'read')){return auren_app_error('account_unavailable','Tu cuenta no está disponible.',403);}
    if((function_exists('bp_is_user_spammer') && bp_is_user_spammer($uid)) || (function_exists('bp_is_user_deleted') && bp_is_user_deleted($uid))){return auren_app_error('account_unavailable','Tu cuenta no está disponible.',403);}
    $pilot=array_map('absint',explode(',',(string)get_option('auren_app_pilot_users','')));
    if(get_option('auren_app_pilot_restricted',false) && !user_can($uid,'manage_options') && !in_array($uid,$pilot,true)){return auren_app_error('pilot_only','Tu cuenta todavía no está habilitada para esta versión de la app.',403);}
    return true;
}

function auren_app_auth_start(WP_REST_Request $request) {
    if (!auren_app_secure_transport()) { return auren_app_error('https_required', 'Se requiere HTTPS.', 503); }
    $challenge = (string) $request->get_param('challenge');
    $state = (string) $request->get_param('state');
    if (!preg_match('/^[A-Za-z0-9_-]{43}$/D', $challenge) || !preg_match('/^[a-f0-9]{64}$/D', $state)) {
        return auren_app_error('invalid_request', 'No se pudo iniciar el acceso. Intenta otra vez.');
    }
    // Do not trust X-Forwarded-For supplied by a client. Shared egress may share this limit.
    $key = 'auren_auth_' . hash('sha256', $_SERVER['REMOTE_ADDR'] ?? 'unknown');
    $count = (int) get_transient($key);
    if ($count >= 30) { return auren_app_error('rate_limited', 'Espera un minuto antes de volver a intentar.', 429); }
    set_transient($key, $count + 1, MINUTE_IN_SECONDS);
    global $wpdb;
    $table = $wpdb->prefix . 'auren_app_codes';
    $wpdb->query($wpdb->prepare("DELETE FROM $table WHERE expires < %d", time()));
    $id = bin2hex(random_bytes(32));
    $saved = $wpdb->insert($table, array('request_id'=>$id, 'challenge'=>$challenge, 'state'=>$state, 'expires'=>time()+300));
    if (!$saved) { return auren_app_error('auth_unavailable', 'El acceso no está disponible por ahora.', 503); }
    return array('request_id'=>$id, 'authorize_url'=>add_query_arg(array('action'=>'auren_app_authorize','request_id'=>$id), admin_url('admin-post.php')));
}

function auren_app_authorize() {
    auren_app_private_headers();
    header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self' auren:; img-src https:; frame-ancestors 'none'; base-uri 'none'");
    if (!auren_app_secure_transport()) { wp_die('Se requiere HTTPS.', '', array('response'=>503)); }
    auth_redirect(); // WordPress/BuddyBoss owns passwords, verification and 2FA.
    $access=auren_app_user_access(get_current_user_id());
    if(is_wp_error($access)){wp_die(esc_html($access->get_error_message()),'Auren',array('response'=>403));}
    global $wpdb;
    $table = $wpdb->prefix . 'auren_app_codes';
    $id = sanitize_text_field(wp_unslash($_GET['request_id'] ?? ''));
    $row = $wpdb->get_row($wpdb->prepare("SELECT * FROM $table WHERE request_id=%s AND expires>=%d AND user_id=0", $id, time()));
    if (!$row) { wp_die('Este acceso venció. Vuelve a la app e intenta de nuevo.', '', array('response'=>400)); }
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') {
        check_admin_referer('auren_app_consent_' . $id);
        $code = bin2hex(random_bytes(32));
        $updated = $wpdb->query($wpdb->prepare("UPDATE $table SET code_hash=%s,user_id=%d,expires=%d WHERE request_id=%s AND user_id=0 AND expires>=%d", hash('sha256',$code),get_current_user_id(),time()+60,$id,time()));
        if (1 !== $updated) { wp_die('Este acceso ya fue utilizado.', '', array('response'=>409)); }
        // Fixed registered redirect. No caller-controlled destinations, tokens or passwords in URL.
        wp_redirect('auren://auth/callback?' . http_build_query(array('request_id'=>$id,'code'=>$code,'state'=>$row->state)), 302, 'Auren');
        exit;
    }
    $user=wp_get_current_user();
    $switch_url=wp_logout_url(add_query_arg(array('action'=>'auren_app_authorize','request_id'=>$id),admin_url('admin-post.php')));
    echo '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>Entrar a la app de Auren</title><style>
    *{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;align-content:center;padding:32px 24px;color:#f2f7ff;font:17px/1.5 system-ui,-apple-system,sans-serif;background:radial-gradient(90% 55% at 50% 0,#0a3a8f 0,transparent 70%),#00091c}
    main{width:100%;max-width:400px;margin:auto;text-align:center}img{width:88px;height:88px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 1px rgba(150,205,255,.35),0 0 0 7px rgba(120,185,255,.12)}
    h1{margin:22px 0 6px;font-size:28px;line-height:1.15;letter-spacing:-.02em}p{margin:0;color:#a9bfe0}button{width:100%;margin:28px 0 10px;padding:16px;border:0;border-radius:16px;font:600 17px/1.2 inherit;font-family:inherit;color:#fff;background:linear-gradient(180deg,#3d8bff,#1459f0);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 12px 30px -10px rgba(22,104,255,.9)}
    a{display:block;padding:13px;color:#7fd3ff;text-decoration:none}</style></head><body><main><img src="'.esc_url(get_avatar_url($user->ID,array('size'=>192))).'" alt=""><h1>Hola, '.esc_html($user->display_name).'</h1><p>Entra a la app con esta cuenta. Tus cursos, tu avance y tu comunidad son los mismos.</p><form method="post">';
    wp_nonce_field('auren_app_consent_' . $id);
    echo '<button>Entrar a la app</button></form><a href="'.esc_url($switch_url).'">Usar otra cuenta</a></main></body></html>';
    exit;
}
add_action('admin_post_auren_app_authorize', 'auren_app_authorize');
add_action('admin_post_nopriv_auren_app_authorize', 'auren_app_authorize');

function auren_app_auth_exchange(WP_REST_Request $request) {
    if (!auren_app_secure_transport()) { return auren_app_error('https_required', 'Se requiere HTTPS.', 503); }
    $verifier = (string) $request->get_param('verifier');
    $code = (string) $request->get_param('code');
    if (!preg_match('/^[A-Za-z0-9._~-]{43,128}$/D', $verifier) || !preg_match('/^[a-f0-9]{64}$/D', $code)) { return auren_app_error('invalid_grant', 'El acceso no es válido.', 401); }
    global $wpdb;
    $table = $wpdb->prefix . 'auren_app_codes';
    $id = (string) $request->get_param('request_id');
    $row = $wpdb->get_row($wpdb->prepare("SELECT * FROM $table WHERE request_id=%s AND expires>=%d AND user_id>0", $id, time()));
    $challenge = rtrim(strtr(base64_encode(hash('sha256',$verifier,true)), '+/', '-_'), '=');
    if (!$row || !hash_equals($row->challenge,$challenge) || !hash_equals($row->code_hash,hash('sha256',$code))) { return auren_app_error('invalid_grant', 'El acceso venció o no es válido.', 401); }
    // Atomic consumption makes simultaneous/replayed exchanges fail.
    $deleted = $wpdb->query($wpdb->prepare("DELETE FROM $table WHERE request_id=%s AND code_hash=%s AND expires>=%d", $id,$row->code_hash,time()));
    if (1 !== $deleted || !get_user_by('id',$row->user_id)) { return auren_app_error('invalid_grant', 'El acceso ya fue utilizado.', 401); }
    $access=auren_app_user_access((int)$row->user_id);
    if(is_wp_error($access)){return $access;}
    $manager = WP_Session_Tokens::get_instance((int)$row->user_id);
    $expires = time() + AUREN_APP_SESSION;
    $token = $manager->create($expires);
    $session = $manager->get($token);
    $session['auren_app'] = true;
    $manager->update($token,$session);
    return array('access_token'=>$row->user_id . '.' . $token,'expires_at'=>$expires,'token_type'=>'Bearer');
}

function auren_app_logout() {
    $pair = auren_app_bearer();
    if ($pair) { WP_Session_Tokens::get_instance($pair[0])->destroy($pair[1]); }
    else { wp_logout(); }
    return array('logged_out'=>true);
}
