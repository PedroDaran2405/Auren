import { useState } from 'react';
import { View } from 'react-native';
import { PlayCover, s } from './PlayCover';
export default function YouTubePlayer({id}:{id:string}){
 const [playing,setPlaying]=useState(false);
 if(!/^[A-Za-z0-9_-]{11}$/.test(id))return null;
 return <View style={s.frame}>{playing?<iframe title="Video en YouTube" src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1&autoplay=1`} style={{width:'100%',height:'100%',border:0}} referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen/>:<PlayCover id={id} onPress={()=>setPlaying(true)}/>}</View>;
}
