<?php
/**
 * Plugin Name: Auren App Bridge
 * Description: API privada y acceso móvil para la app propia de Auren. Integra el encabezado mediante recursos propios.
 * Version: 0.8.0
 * Requires PHP: 8.1
 * License: GPL-2.0-or-later
 */
defined('ABSPATH') || exit;
define('AUREN_APP_VERSION','0.8.0');
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/includes/login.php';
require_once __DIR__ . '/includes/academy.php';
require_once __DIR__ . '/includes/community.php';
require_once __DIR__ . '/includes/interactions.php';
require_once __DIR__ . '/includes/profile.php';
require_once __DIR__ . '/includes/gamification.php';
require_once __DIR__ . '/includes/gamification-web.php';
require_once __DIR__ . '/includes/startup.php';
require_once __DIR__ . '/includes/registration.php';
require_once __DIR__ . '/includes/spaces.php';
require_once __DIR__ . '/includes/ruta.php';
require_once __DIR__ . '/includes/blog.php';
require_once __DIR__ . '/includes/senales.php';
require_once __DIR__ . '/includes/rest.php';
require_once __DIR__ . '/includes/web.php';
require_once __DIR__ . '/includes/admin.php';
if(defined('WP_CLI') && WP_CLI){require_once __DIR__ . '/includes/cli.php';}
register_activation_hook(__FILE__, 'auren_app_install');
register_deactivation_hook(__FILE__,static function(){wp_clear_scheduled_hook('auren_app_cleanup_signups');});

function auren_app_install() {
    global $wpdb;
    require_once ABSPATH . 'wp-admin/includes/upgrade.php';
    $table = $wpdb->prefix . 'auren_app_codes';
    dbDelta("CREATE TABLE $table (
        request_id varchar(64) NOT NULL,
        challenge varchar(43) NOT NULL,
        state varchar(64) NOT NULL,
        code_hash varchar(64) NOT NULL DEFAULT '',
        user_id bigint(20) unsigned NOT NULL DEFAULT 0,
        expires bigint(20) unsigned NOT NULL,
        PRIMARY KEY  (request_id),
        KEY expires (expires)
    ) {$wpdb->get_charset_collate()};");
}

function auren_app_error($code, $message, $status = 400) {
    return new WP_Error($code, $message, array('status' => $status));
}

function auren_app_private_headers() {
    nocache_headers();
    header('Cache-Control: private, no-store, max-age=0');
    header('Referrer-Policy: no-referrer');
    header('X-Robots-Tag: noindex, nofollow');
}
