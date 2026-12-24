<?php
defined('ABSPATH') || exit;
/** Blog articles as plain blocks, so the phone draws them with its own components instead of loading a web page. */
function auren_app_blog_card($p) {
    $c=function_exists('auren_blog_cat')?auren_blog_cat($p):(get_the_category($p->ID)[0]??null);
    return array('id'=>$p->ID,'title'=>auren_app_text(get_the_title($p)),'summary'=>auren_app_text(get_the_excerpt($p)),'image_url'=>get_the_post_thumbnail_url($p,'large')?:null,
        'category'=>$c?array('slug'=>$c->slug,'name'=>auren_app_text($c->name)):null,'minutes'=>function_exists('auren_blog_minutes')?auren_blog_minutes($p):1,'date'=>get_post_time('c',true,$p),'url'=>get_permalink($p));
}
function auren_app_blog($page,$category='') {
    $args=array('post_type'=>'post','post_status'=>'publish','has_password'=>false,'posts_per_page'=>10,'paged'=>$page,'ignore_sticky_posts'=>true);
    if($category!==''){ $args['category_name']=$category; }
    $q=new WP_Query($args); $cats=array();
    foreach(get_categories(array('hide_empty'=>true)) as $c){ $cats[]=array('slug'=>$c->slug,'name'=>auren_app_text($c->name)); }
    return array('items'=>array_map('auren_app_blog_card',$q->posts),'categories'=>$cats,'next_page'=>$page<$q->max_num_pages?$page+1:null);
}
function auren_app_article($id) {
    $p=get_post($id);
    if(!$p || $p->post_type!=='post' || $p->post_status!=='publish' || post_password_required($p)){ return auren_app_error('not_found','Este artículo no está disponible.',404); }
    return auren_app_blog_card($p)+array('blocks'=>auren_app_blocks(do_blocks(strip_shortcodes($p->post_content))));
}
/** HTML → heading, text, list, image, table, box. Anything else is read as text; scripts and embeds are dropped. */
function auren_app_blocks($html) {
    if(!class_exists('DOMDocument') || trim($html)===''){ return array(); }
    $d=new DOMDocument(); $old=libxml_use_internal_errors(true);
    $d->loadHTML('<?xml encoding="utf-8"?><div id="r">'.$html.'</div>',LIBXML_NONET); libxml_clear_errors(); libxml_use_internal_errors($old);
    $root=$d->getElementById('r'); $out=array();
    if($root){ auren_app_block_walk($root,$out); }
    return $out;
}
function auren_app_block_runs($n,$b=false,$u=null) {
    $runs=array();
    foreach($n->childNodes as $c){
        if($c instanceof DOMText){ $t=preg_replace('/\s+/u',' ',$c->textContent); if($t!==''){ $runs[]=array_filter(array('t'=>$t,'b'=>$b,'u'=>$u)); } continue; }
        if(!$c instanceof DOMElement || in_array($c->nodeName,array('script','style','iframe','ul','ol','svg'),true)){ continue; }
        if($c->nodeName==='br'){ $runs[]=array('t'=>"\n"); continue; }
        $link=$u; if($c->nodeName==='a'){ $h=$c->getAttribute('href'); $h=str_starts_with($h,'/')?home_url($h):$h; $link=str_starts_with($h,'https://')?esc_url_raw($h):$u; }
        $runs=array_merge($runs,auren_app_block_runs($c,$b||in_array($c->nodeName,array('strong','b','th'),true),$link));
    }
    return $runs;
}
function auren_app_block_walk($node,&$out) {
    foreach($node->childNodes as $n){
        if($n instanceof DOMText){ if(trim($n->textContent)!==''){ $out[]=array('type'=>'p','runs'=>array(array('t'=>trim($n->textContent)))); } continue; }
        if(!$n instanceof DOMElement){ continue; }
        $t=$n->nodeName; $class=' '.$n->getAttribute('class').' ';
        if(in_array($t,array('script','style','iframe','noscript','svg','form'),true)){ continue; }
        if(preg_match('/^h[1-6]$/',$t) || $t==='p'){
            $runs=auren_app_block_runs($n); if(trim(implode('',array_column($runs,'t')))!==''){ $out[]=array('type'=>$t==='p'?'p':($t==='h2'?'h2':'h3'),'runs'=>$runs); }
        }elseif($t==='ul' || $t==='ol'){
            $items=array(); foreach($n->childNodes as $li){ if($li->nodeName==='li'){ $items[]=auren_app_block_runs($li); } }
            if($items){ $out[]=array('type'=>$t,'items'=>$items); }
        }elseif($t==='img'){
            $src=$n->getAttribute('src'); if(str_starts_with($src,'https://')){ $w=(int)$n->getAttribute('width'); $h=(int)$n->getAttribute('height'); $out[]=array('type'=>'img','url'=>esc_url_raw($src),'alt'=>$n->getAttribute('alt'),'ratio'=>$w&&$h?round($w/$h,3):1.6); }
        }elseif($t==='table'){
            $rows=array(); foreach($n->getElementsByTagName('tr') as $tr){ $row=array(); foreach($tr->childNodes as $c){ if($c instanceof DOMElement){ $row[]=trim(preg_replace('/\s+/u',' ',$c->textContent)); } } $rows[]=$row; }
            if($rows){ $out[]=array('type'=>'table','rows'=>$rows,'head'=>$n->getElementsByTagName('th')->length>0); }
        }elseif($t==='figcaption'){
            $runs=auren_app_block_runs($n); if($runs){ $out[]=array('type'=>'note','runs'=>$runs); }
        }elseif(str_contains($class,'ab-clave') && !str_contains($class,'ab-clave__') || str_contains($class,'ab-nota')){
            $in=array(); auren_app_block_walk($n,$in); $out[]=array('type'=>'box','blocks'=>$in);
        }else{ auren_app_block_walk($n,$out); }
    }
}
