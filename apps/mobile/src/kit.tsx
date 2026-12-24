import React, { useRef, useState } from 'react';
import { Image, type ImageSourcePropType, PanResponder, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronDown } from './icons';
import { Glass, Press, colors as c, tap } from './glass';
import { font, u } from './ui';

export const openWeb=(url:string)=>void WebBrowser.openBrowserAsync(url,{toolbarColor:c.bg,controlsColor:c.mint}).catch(()=>{});
/** Pictures of the site, with the title on top of a dark fade. */
export function Cover({source,title,text,height=230}:{source:ImageSourcePropType;title:string;text?:string;height?:number}) {
 return <View style={[k.cover,{minHeight:height}]}><Image source={source} style={[StyleSheet.absoluteFill,{width:'100%',height:'100%'}]} resizeMode="cover" accessible={false}/><LinearGradient colors={['rgba(0,9,28,0)','rgba(0,9,28,.55)','rgba(0,9,28,.94)']} locations={[0,.45,1]} style={StyleSheet.absoluteFill}/><View style={{padding:20,gap:8}}><Text accessibilityRole="header" style={u.title}>{title}</Text>{!!text&&<Text style={[u.body,{color:'#d5e3f9'}]}>{text}</Text>}</View></View>;
}
export function Segments<T extends string>({items,value,onChange,label}:{items:{id:T;label:string}[];value:T;onChange:(v:T)=>void;label:string}) {
 return <View accessibilityRole="tablist" accessibilityLabel={label} style={k.segments}>{items.map(x=><Pressable key={x.id} accessibilityRole="tab" accessibilityLabel={x.label} accessibilityState={{selected:value===x.id}} aria-selected={value===x.id} onPress={()=>{tap();onChange(x.id);}} style={[k.segment,value===x.id&&k.segmentOn]}><Text numberOfLines={1} style={[k.segmentText,value===x.id&&{color:'#fff'}]}>{x.label}</Text></Pressable>)}</View>;
}
export function Chips<T extends string>({items,value,onChange}:{items:{id:T;label:string}[];value:T;onChange:(v:T)=>void}) {
 return <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginHorizontal:-20}} contentContainerStyle={{gap:8,paddingHorizontal:20}}>{items.map(x=><Pressable key={x.id} accessibilityRole="button" accessibilityLabel={x.label} accessibilityState={{selected:value===x.id}} onPress={()=>{tap();onChange(x.id);}} style={[k.chip,value===x.id&&k.chipOn]}><Text style={[k.chipText,value===x.id&&{color:'#fff'}]}>{x.label}</Text></Pressable>)}</ScrollView>;
}
export function Numbered({items}:{items:[string,string][]}) {
 return <View>{items.map(([title,text],i)=><View key={title} style={{flexDirection:'row',gap:14}}><View style={{alignItems:'center'}}><View style={k.number}><Text style={k.numberText}>{i+1}</Text></View>{i<items.length-1&&<View style={k.thread}/>}</View><View style={{flex:1,gap:4,paddingTop:5,paddingBottom:i<items.length-1?22:0}}><Text style={u.author}>{title}</Text>{!!text&&<Text style={u.body}>{text}</Text>}</View></View>)}</View>;
}
export function Faq({items}:{items:[string,string][]}) {
 const [open,setOpen]=useState(-1);
 return <Glass>{items.map(([q,a],i)=><View key={q} style={i>0&&{borderTopWidth:1,borderTopColor:c.line}}><Pressable accessibilityRole="button" accessibilityLabel={q} accessibilityState={{expanded:open===i}} onPress={()=>{tap();setOpen(open===i?-1:i);}} style={[u.between,{padding:17,minHeight:56}]}><Text style={[u.author,{flex:1}]}>{q}</Text><View style={{transform:[{rotate:open===i?'180deg':'0deg'}]}}><ChevronDown size={19} color={c.muted}/></View></Pressable>{open===i&&<Text style={[u.body,{paddingHorizontal:17,paddingBottom:18}]}>{a}</Text>}</View>)}</Glass>;
}
export function Slider({label,display,min,max,step,value,onChange}:{label:string;display:string;min:number;max:number;step:number;value:number;onChange:(n:number)=>void}) {
 const width=useRef(1),start=useRef(0),last=useRef(value),change=useRef(onChange);change.current=onChange;last.current=value;
 const set=(x:number)=>{const raw=min+Math.max(0,Math.min(1,x/width.current))*(max-min),n=Math.round((min+Math.round((raw-min)/step)*step)*100)/100;if(n!==last.current){last.current=n;tap();change.current(n);}};
 const nudge=(d:number)=>change.current(Math.max(min,Math.min(max,Math.round((last.current+d*step)*100)/100)));
 const pan=useRef(PanResponder.create({onStartShouldSetPanResponder:()=>true,onMoveShouldSetPanResponder:()=>true,onPanResponderTerminationRequest:()=>false,onPanResponderGrant:e=>{start.current=e.nativeEvent.locationX-14;set(start.current);},onPanResponderMove:(_,m)=>set(start.current+m.dx)})).current;
 const p=(value-min)/(max-min)*100;
 return <View style={{gap:4}}><View style={u.between}><Text style={u.caption}>{label}</Text><Text style={[u.author,{fontVariant:['tabular-nums']}]}>{display}</Text></View><View {...pan.panHandlers} accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{text:display}} accessibilityActions={[{name:'increment'},{name:'decrement'}]} onAccessibilityAction={e=>nudge(e.nativeEvent.actionName==='increment'?1:-1)} onLayout={e=>{width.current=Math.max(1,e.nativeEvent.layout.width-28);}} style={{height:44,justifyContent:'center',paddingHorizontal:14}}><View pointerEvents="none" style={[u.track,{height:8,overflow:'visible'}]}><LinearGradient colors={['#1668ff','#45c8ff']} start={{x:0,y:0}} end={{x:1,y:0}} style={{height:8,borderRadius:8,width:`${p}%`}}/><View style={[k.knob,{left:`${p}%`}]}/></View></View></View>;
}
export function Row({icon,title,text,onPress,right,badge}:{icon?:React.ReactNode;title:string;text?:string;onPress?:()=>void;right?:React.ReactNode;badge?:string}) {
 const inside=<Glass style={{padding:16}}><View style={[u.row,{gap:14}]}>{icon&&<View style={k.icon}>{icon}</View>}<View style={{flex:1,gap:2}}><Text style={u.author}>{title}</Text>{!!text&&<Text style={u.caption}>{text}</Text>}</View>{!!badge&&<Text style={u.tag}>{badge}</Text>}{right}</View></Glass>;
 return onPress?<Press accessibilityLabel={title} onPress={onPress}>{inside}</Press>:inside;
}
export const k=StyleSheet.create({
 cover:{borderRadius:26,overflow:'hidden',justifyContent:'flex-end',borderWidth:1,borderColor:'rgba(150,205,255,.24)',backgroundColor:c.raised},
 segments:{flexDirection:'row',padding:4,borderRadius:16,backgroundColor:'rgba(2,14,42,.6)',borderWidth:1,borderColor:c.line},segment:{flex:1,minHeight:44,alignItems:'center',justifyContent:'center',borderRadius:12,paddingHorizontal:4},segmentOn:{backgroundColor:'rgba(70,140,255,.38)'},segmentText:{fontFamily:font.medium,fontSize:13.5,color:c.muted},
 chip:{minHeight:44,paddingHorizontal:17,justifyContent:'center',borderRadius:22,borderWidth:1,borderColor:c.line,backgroundColor:c.surface},chipOn:{backgroundColor:c.primary,borderColor:'#4a97ff'},chipText:{fontFamily:font.medium,fontSize:14,color:c.muted},
 number:{width:32,height:32,borderRadius:16,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(70,140,255,.24)',borderWidth:1,borderColor:'rgba(130,195,255,.36)'},numberText:{fontFamily:font.bold,fontSize:14,color:'#cfe8ff'},thread:{flex:1,width:1,backgroundColor:'rgba(130,195,255,.24)',marginVertical:5},
 knob:{position:'absolute',top:-9,width:26,height:26,marginLeft:-13,borderRadius:13,backgroundColor:'#fff',borderWidth:6,borderColor:'#2f86ff'},
 icon:{width:44,height:44,borderRadius:14,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(70,140,255,.2)'},
});
