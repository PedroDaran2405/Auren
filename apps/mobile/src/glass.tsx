import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';

/** Auren look: deep blue with light coming from above, and glass surfaces on top of it. */
export const colors = { bg:'#00091c',surface:'rgba(128,178,255,.085)',raised:'#0c2350',line:'rgba(140,195,255,.16)',text:'#f2f7ff',muted:'#a4b9da',primary:'#1668ff',mint:'#45c8ff',up:'#4ee3a0',down:'#ff8aa5' };
export const native = Platform.OS!=='web';
export const tap = () => { if(native)void Haptics.selectionAsync().catch(()=>{}); };
export const success = () => { if(native)void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(()=>{}); };

export function Backdrop() {
 return <View pointerEvents="none" style={StyleSheet.absoluteFill}><LinearGradient colors={['#0c3f9f','#07245f','#00091c']} locations={[0,.42,1]} style={{position:'absolute',top:0,left:0,right:0,height:460}}/></View>;
}
/** Glass panel. Its light is a gradient, so it costs nothing to draw in long lists. */
export function Glass({children,style,strong=false}:{children?:React.ReactNode;style?:StyleProp<ViewStyle>;strong?:boolean}) {
 return <View style={[g.glass,style]}><LinearGradient pointerEvents="none" colors={strong?['rgba(120,185,255,.26)','rgba(40,100,220,.12)']:['rgba(150,200,255,.13)','rgba(70,130,230,.05)']} start={{x:0,y:0}} end={{x:.6,y:1}} style={StyleSheet.absoluteFill}/>{children}</View>;
}
/** Pressable that gives a little under the finger. */
export function Press({children,style,onPress,scale=.975,...rest}:Omit<PressableProps,'style'|'children'>&{children:React.ReactNode;style?:StyleProp<ViewStyle>;scale?:number}) {
 const v=useRef(new Animated.Value(1)).current,to=(n:number)=>Animated.spring(v,{toValue:n,useNativeDriver:native,speed:40,bounciness:4}).start();
 return <Pressable accessibilityRole="button" {...rest} onPressIn={()=>to(scale)} onPressOut={()=>to(1)} onPress={onPress?e=>{tap();onPress(e);}:undefined}><Animated.View style={[style,{transform:[{scale:v}]}]}>{children}</Animated.View></Pressable>;
}
/** One short entrance per screen: from the right when going in, from the left when coming back, a fade between tabs. */
export function Stage({children,from}:{children:React.ReactNode;from:number}) {
 const v=useRef(new Animated.Value(0)).current;
 useEffect(()=>{const a=Animated.timing(v,{toValue:1,duration:260,easing:Easing.bezier(.2,.8,.2,1),useNativeDriver:native});a.start();return()=>a.stop();},[v]);
 return <Animated.View style={{opacity:v,transform:[{translateX:v.interpolate({inputRange:[0,1],outputRange:[from*34,0]})}]}}>{children}</Animated.View>;
}
export function Skeleton({height=120,style}:{height?:number;style?:StyleProp<ViewStyle>}) {
 const v=useRef(new Animated.Value(.45)).current;
 useEffect(()=>{const a=Animated.loop(Animated.sequence([Animated.timing(v,{toValue:1,duration:700,useNativeDriver:native}),Animated.timing(v,{toValue:.45,duration:700,useNativeDriver:native})]));a.start();return()=>a.stop();},[v]);
 return <Animated.View accessible={false} style={[{height,borderRadius:22,backgroundColor:'rgba(140,190,255,.09)',opacity:v},style]}/>;
}
export const g=StyleSheet.create({glass:{borderRadius:22,borderWidth:1,borderColor:colors.line,overflow:'hidden',backgroundColor:'rgba(6,24,64,.55)'}});
