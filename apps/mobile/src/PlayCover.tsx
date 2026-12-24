import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Play } from './icons';
export function PlayCover({id,onPress}:{id:string;onPress:()=>void}){
 return <Pressable accessibilityRole="button" accessibilityLabel="Reproducir video" onPress={onPress} style={{flex:1,alignItems:'center',justifyContent:'center'}}><Image source={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} contentFit="cover" transition={200} style={StyleSheet.absoluteFill} accessible={false}/><View style={s.play}><Play size={28} color="#fff" fill="#fff"/></View></Pressable>;
}
export const s=StyleSheet.create({frame:{aspectRatio:16/9,borderRadius:22,overflow:'hidden',backgroundColor:'#04123a',borderWidth:1,borderColor:'rgba(150,205,255,.24)'},play:{width:72,height:72,paddingLeft:5,borderRadius:36,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(22,104,255,.82)',borderWidth:1,borderColor:'rgba(255,255,255,.5)'}});
