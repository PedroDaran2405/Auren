<?php
defined('ABSPATH') || exit;

add_action('rest_api_init',function() {
    $route = static function($path,$method,$callback,$public=false) {
        register_rest_route('auren/v1',$path,array('methods'=>$method,'callback'=>$callback,'permission_callback'=>$public ? '__return_true' : 'auren_app_permission'));
    };
    $route('/auth/start','POST','auren_app_auth_start',true);
    $route('/auth/exchange','POST','auren_app_auth_exchange',true);
    register_rest_route('auren/v1','/logout',array('methods'=>'POST','callback'=>'auren_app_logout','permission_callback'=>function(){
        return auren_app_secure_transport() && is_user_logged_in()?true:auren_app_error('login_required','Inicia sesión para continuar.',401);
    }));
    $route('/registration','GET','auren_app_registration_config',true);
    $route('/registration','POST','auren_app_register',true);
    $route('/startup','GET','auren_app_startup');
    $route('/ruta','GET',function(){auren_app_ruta_reward();return auren_app_ruta();});
    $route('/ruta','POST','auren_app_save_ruta');
    $route('/strategy','POST','auren_app_strategy');
    $route('/profile/photo','POST','auren_app_save_photo');
    $route('/blog','GET',fn($r)=>auren_app_blog(max(1,min(1000,(int)($r->get_param('page')?:1))),sanitize_title((string)$r->get_param('filter'))));
    $route('/blog/(?P<id>[1-9][0-9]*)','GET',fn($r)=>auren_app_article((int)$r['id']));
    $route('/signals','GET',fn($r)=>auren_app_signals(max(1,min(1000,(int)($r->get_param('page')?:1)))));
    $route('/spaces','GET',function($r){$q=auren_app_space_query($r);return is_wp_error($q)?$q:auren_app_spaces();});
    $route('/groups','GET',function($r){$q=auren_app_space_query($r,array('mine','all'));return is_wp_error($q)?$q:auren_app_groups($q[0],$q[2],$q[1]);});
    $route('/groups/(?P<id>[1-9][0-9]*)','GET',function($r){$q=auren_app_space_query($r);return is_wp_error($q)?$q:auren_app_group_detail((int)$r['id']);});
    $route('/groups/(?P<id>[1-9][0-9]*)/members','GET',function($r){$q=auren_app_space_query($r);return is_wp_error($q)?$q:auren_app_group_members((int)$r['id'],$q[0]);});
    $route('/groups/(?P<id>[1-9][0-9]*)/activity','GET',function($r){$q=auren_app_space_query($r);return is_wp_error($q)?$q:auren_app_group_activity((int)$r['id'],$q[0]);});
    $route('/groups/(?P<id>[1-9][0-9]*)/join','POST','auren_app_join_group');
    $route('/forums','GET',function($r){$q=auren_app_space_query($r);return is_wp_error($q)?$q:auren_app_forums($q[0],0,$q[1]);});
    $route('/forums/(?P<id>[1-9][0-9]*)','GET',function($r){$q=auren_app_space_query($r);return is_wp_error($q)?$q:auren_app_forum_detail((int)$r['id'],$q[0],$q[1]);});
    $route('/forums/(?P<id>[1-9][0-9]*)/topics','POST','auren_app_create_topic');
    $route('/topics/(?P<id>[1-9][0-9]*)','GET',function($r){$q=auren_app_space_query($r);return is_wp_error($q)?$q:auren_app_topic_detail((int)$r['id'],$q[0]);});
    $route('/topics/(?P<id>[1-9][0-9]*)/replies','POST','auren_app_create_reply');

    $route('/me','GET',function() {
        $u = wp_get_current_user();
        $community=auren_app_has_buddyboss_route('/buddyboss/v1/activity');
        $notifications=auren_app_has_buddyboss_route('/buddyboss/v1/notifications');
        return array('id'=>$u->ID,'name'=>$u->display_name,'avatar_url'=>set_url_scheme(get_avatar_url($u->ID,array('size'=>300)),'https'),'site_url'=>home_url('/'),
            'profile_url'=>function_exists('bp_core_get_user_domain')?auren_app_safe_url(bp_core_get_user_domain($u->ID),true):null,
            'community_url'=>function_exists('bp_get_activity_directory_permalink')?auren_app_safe_url(bp_get_activity_directory_permalink(),true):null,
            'joined'=>substr($u->user_registered,0,10),'unread_notifications'=>$notifications?auren_app_unread_count():0,
            'capabilities'=>array('academy'=>auren_app_lms_ready() === true,'community'=>$community,'notifications'=>$notifications,'checkout'=>false,
                'groups'=>auren_app_has_buddyboss_route('/buddyboss/v1/groups'),'forums'=>auren_app_has_buddyboss_route('/buddyboss/v1/forums'),
                'post_title'=>function_exists('bb_is_activity_post_title_enabled')&&bb_is_activity_post_title_enabled(),
                'profile'=>auren_app_has_buddyboss_route('/buddyboss/v1/xprofile/groups'),'members'=>auren_app_has_buddyboss_route('/buddyboss/v1/members'),
                'block'=>auren_app_has_buddyboss_route('/buddyboss/v1/moderation'),
                'report'=>auren_app_has_buddyboss_route('/buddyboss/v1/moderation/report')),
            'cover_url'=>function_exists('bp_attachments_get_attachment')?auren_app_safe_url(bp_attachments_get_attachment('url',array('object_dir'=>'members','item_id'=>$u->ID,'type'=>'cover-image'))):null,
            'branding'=>auren_app_branding(),'gamification'=>auren_app_gamification(),
            'environment'=>wp_get_environment_type());
    });
    $route('/courses','GET',function($r) {
        $ready = auren_app_lms_ready();
        if (is_wp_error($ready)) { return $ready; }
        $page = max(1,min(1000,(int)($r->get_param('page') ?: 1)));
        $query = new WP_Query(array('post_type'=>'sfwd-courses','post_status'=>'publish','posts_per_page'=>20,'paged'=>$page,'orderby'=>'ID','order'=>'ASC'));
        $items = array();
        foreach ($query->posts as $p) {
            $course = auren_app_course($p->ID);
            if (!is_wp_error($course)) { $items[] = $course; }
            elseif ($course->get_error_data()['status'] === 503) { return $course; }
        }
        return array('items'=>$items,'next_page'=>$page < $query->max_num_pages ? $page+1 : null);
    });
    $route('/courses/(?P<course>[1-9][0-9]*)','GET',fn($r)=>auren_app_course((int)$r['course'],true));
    $route('/courses/(?P<course>[1-9][0-9]*)/lessons/(?P<lesson>[1-9][0-9]*)','GET',fn($r)=>auren_app_lesson((int)$r['course'],(int)$r['lesson']));
    $route('/courses/(?P<course>[1-9][0-9]*)/lessons/(?P<lesson>[1-9][0-9]*)/complete','POST',fn($r)=>auren_app_complete((int)$r['course'],(int)$r['lesson']));
    $page=static fn($r)=>max(1,min(1000,(int)($r->get_param('page')?:1)));
    $search=static function($r){$value=$r->get_param('search');return is_string($value)?mb_substr(sanitize_text_field($value),0,80):'';};
    $route('/community','GET',fn($r)=>auren_app_community($page($r),in_array($r->get_param('filter'),array('mine','liked'),true)?$r->get_param('filter'):'all',$search($r)));
    $route('/community','POST',fn($r)=>auren_app_create_activity($r));
    $route('/community/(?P<activity>[1-9][0-9]*)','GET',fn($r)=>auren_app_activity((int)$r['activity']));
    $route('/community/(?P<activity>[1-9][0-9]*)','PATCH',fn($r)=>auren_app_change_activity($r));
    $route('/community/(?P<activity>[1-9][0-9]*)','DELETE',fn($r)=>auren_app_change_activity($r,true));
    $route('/community/(?P<activity>[1-9][0-9]*)/comments','POST',fn($r)=>auren_app_create_activity($r,(int)$r['activity']));
    $route('/community/(?P<activity>[1-9][0-9]*)/like','PUT','auren_app_like');
    $route('/community/(?P<activity>[1-9][0-9]*)/report','POST','auren_app_report');
    $route('/reports','GET','auren_app_report_form');
    $route('/gamification','GET','auren_app_gamification');
    $route('/profile','GET','auren_app_profile');
    $route('/profile','PATCH','auren_app_save_profile');
    $route('/members','GET',fn($r)=>auren_app_members($page($r),$search($r)));
    $route('/blocked','GET',fn($r)=>auren_app_blocked_members($page($r)));
    $route('/members/(?P<member>[1-9][0-9]*)','GET',fn($r)=>auren_app_member((int)$r['member']));
    $route('/members/(?P<member>[1-9][0-9]*)/block','PUT','auren_app_block_member');
    $route('/notifications','GET',fn($r)=>auren_app_notifications($page($r),$r->get_param('filter')==='read'));
    $route('/notifications/read','PUT','auren_app_read_visible_notifications');
    $route('/notifications/(?P<notification>[1-9][0-9]*)/read','PUT','auren_app_read_notification');
});

add_filter('rest_pre_dispatch',function($result,$server,$request) {
    if (str_starts_with($request->get_route(),'/auren/v1/') && ($request->has_param('user_id') || $request->has_param('user'))) {
        return auren_app_error('invalid_target','La operación solo se permite para tu propia cuenta.',400);
    }
    return $result;
},10,3);

add_filter('rest_post_dispatch',function($response,$server,$request) {
    if (str_starts_with($request->get_route(),'/auren/v1/')) {
        $response = rest_ensure_response($response);
        $response->header('Cache-Control','private, no-store, max-age=0');
        $response->header('Vary','Cookie, Authorization, Origin');
        $elapsed=max(0,(microtime(true)-(float)($_SERVER['REQUEST_TIME_FLOAT']??microtime(true)))*1000);
        $timing=$response->get_headers()['Server-Timing']??'';
        $response->header('Server-Timing',($timing?$timing.', ':'').'auren_php;dur='.round($elapsed,1));
        $response->header('X-Robots-Tag','noindex, nofollow');
    }
    return $response;
},10,3);
