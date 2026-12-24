import { useState } from 'react';
import { Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { PlayCover, s } from './PlayCover';
export default function YouTubePlayer({id}:{id:string}){
 const [playing,setPlaying]=useState(false);const [failed,setFailed]=useState(false);
 if(!/^[A-Za-z0-9_-]{11}$/.test(id))return null;
 const origin=process.env.EXPO_PUBLIC_WORDPRESS_URL??'https://www.aurenfx.com';
 return <View style={s.frame}>{failed?<Text style={{color:'#f2f7ff',padding:22}}>No pudimos cargar el video. Revisa tu conexión e intenta de nuevo.</Text>:playing?<WebView source={{uri:`https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1&autoplay=1`,headers:{Referer:origin}}} originWhitelist={['https://www.youtube-nocookie.com']} onShouldStartLoadWithRequest={r=>r.url.startsWith('https://www.youtube-nocookie.com/embed/')||r.url==='about:blank'} allowsFullscreenVideo allowsInlineMediaPlayback mediaPlaybackRequiresUserAction={false} sharedCookiesEnabled={false} thirdPartyCookiesEnabled={false} onError={()=>setFailed(true)} style={{flex:1,backgroundColor:'#000'}}/>:<PlayCover id={id} onPress={()=>setPlaying(true)}/>}</View>;
}
