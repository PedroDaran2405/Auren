import brandAsset from './brandAsset';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, Ellipsis, Heart, MessageCircle } from './icons';
import type { Activity, ActivityComment, Course } from '@auren/api-client';
import { Glass, Press, colors } from './glass';

export { colors };
export const font = { regular:'PlusJakartaSans_400Regular',medium:'PlusJakartaSans_600SemiBold',bold:'PlusJakartaSans_700Bold',heavy:'PlusJakartaSans_800ExtraBold' };
export function Button({children,onPress,secondary=false,disabled=false,compact=false}:{children:React.ReactNode;onPress:()=>void;secondary?:boolean;disabled?:boolean;compact?:boolean}) {
 return <Press disabled={disabled} accessibilityState={{disabled}} onPress={onPress} style={[u.button,secondary||disabled?u.secondary:u.primary,compact&&{minHeight:44,paddingVertical:10}]}>{!secondary&&!disabled&&<LinearGradient pointerEvents="none" colors={['#4a97ff','#1459f0']} style={[StyleSheet.absoluteFill,{borderRadius:16}]}/>}<Text style={[u.buttonText,disabled&&{color:colors.muted}]}>{children}</Text></Press>;
}
export function Avatar({url,name,size=40}:{url?:string|null;name:string;size?:number}) {
 const [failed,setFailed]=useState(false);useEffect(()=>setFailed(false),[url]);
 return <View style={{width:size,height:size,borderRadius:size/2,backgroundColor:colors.raised,alignItems:'center',justifyContent:'center',overflow:'hidden'}}>{url&&!failed?<Image source={url} onError={()=>setFailed(true)} style={{width:size,height:size}} contentFit="cover" transition={150} accessibilityLabel={name}/>:<Text style={{fontFamily:font.bold,color:colors.mint,fontSize:size*.35}}>{name.trim().slice(0,1).toUpperCase()||'A'}</Text>}</View>;
}
export function DateLabel({value}:{value:string}) {
 let text='';
 try {const date=new Date(/(?:Z|[+-]\d\d:\d\d)$/.test(value)?value:value+'Z');if(!Number.isNaN(date.getTime()))text=new Intl.DateTimeFormat('es-MX',{day:'numeric',month:'short',year:'numeric'}).format(date);}catch{}
 return text?<Text style={u.caption}>{text}</Text>:null;
}
export function Track({percent,label,height=7}:{percent:number;label:string;height?:number}) {
 const n=Math.max(0,Math.min(100,percent));
 return <View accessibilityRole="progressbar" accessibilityValue={{min:0,max:100,now:n}} aria-valuemin={0} aria-valuemax={100} aria-valuenow={n} accessibilityLabel={label} style={[u.track,{height}]}>{n>0&&<LinearGradient colors={['#1668ff','#45c8ff']} start={{x:0,y:0}} end={{x:1,y:0}} style={{height,borderRadius:height,width:`${Math.max(n,4)}%`}}/>}</View>;
}
export function ProgressBar({course}:{course:Course}) {
 return <View style={{gap:9}}><View style={u.between}><Text style={u.caption}>{course.progress.total?`${course.progress.completed} de ${course.progress.total} clases`:'Clases por publicar'}</Text><Text style={u.percent}>{course.progress.percent}%</Text></View><Track percent={course.progress.percent} label={`Avance de ${course.title}`}/></View>;
}
export function CourseArt({url,ratio=1.78}:{url:string|null;ratio?:number}) {
 return url?<Image source={url} contentFit="cover" transition={200} style={{width:'100%',aspectRatio:ratio,backgroundColor:colors.raised}} accessible={false}/>:<View style={[u.courseArt,{aspectRatio:ratio}]}><Image source={brandAsset} contentFit="contain" style={{width:'56%',height:34}} accessible={false}/></View>;
}
export function CourseCard({course,onPress,onContinue}:{course:Course;onPress:()=>void;onContinue?:()=>void}) {
 const done=course.progress.percent===100;
 return <Glass><Pressable accessibilityRole="button" accessibilityLabel={`Abrir ${course.title}`} onPress={onPress} style={({pressed})=>[pressed&&{opacity:.85}]}><CourseArt url={course.image_url}/><View style={{padding:18,paddingBottom:0,gap:6}}><Text style={u.cardTitle}>{course.title}</Text><View style={[u.row,{gap:6}]}>{done&&<Check size={15} color={colors.up}/>}<Text style={[u.caption,done&&{color:colors.up}]}>{done?'Curso terminado':course.access.label}</Text></View></View></Pressable><View style={u.courseBody}><ProgressBar course={course}/><Button compact onPress={onContinue??onPress}>{done?'Repasar curso':course.progress.completed?'Continuar':'Empezar curso'}</Button></View></Glass>;
}
export function ActivityCard({item,onPress,detail=false,onLike,onMenu,onAuthor,disabled=false}:{item:Activity;onPress?:()=>void;detail?:boolean;onLike?:()=>void;onMenu?:()=>void;onAuthor?:()=>void;disabled?:boolean}) {
 const body=<>{!!item.title&&<Text style={u.sectionTitle}>{item.title}</Text>}{!!item.text&&<Text selectable={detail} numberOfLines={detail?undefined:5} style={[u.postText,detail&&{fontSize:16,lineHeight:27}]}>{item.text}</Text>}{!!item.image_url&&<Image source={item.image_url} contentFit="cover" transition={200} style={u.postImage} accessibilityLabel="Imagen de la publicación"/>}</>;
 return <Glass style={u.postCard}><View style={[u.row,{gap:11}]}><Avatar url={item.author.avatar_url} name={item.author.name}/><View style={{flex:1,gap:3}}>{onAuthor?<Pressable accessibilityRole="button" accessibilityLabel={`Ver perfil de ${item.author.name}`} onPress={onAuthor}><Text style={u.author}>{item.author.name||'Miembro de Auren'}</Text></Pressable>:<Text style={u.author}>{item.author.name||'Miembro de Auren'}</Text>}<View style={[u.row,{gap:8}]}><DateLabel value={item.date}/>{item.privacy==='onlyme'&&<Text style={u.caption}>· Solo yo</Text>}</View></View>{!!item.group_name&&<Text numberOfLines={1} style={[u.tag,{maxWidth:120}]}>{item.group_name}</Text>}{onMenu&&<Pressable accessibilityRole="button" accessibilityLabel={`Opciones de la publicación de ${item.author.name}`} onPress={onMenu} hitSlop={12}><Ellipsis size={21} color={colors.muted}/></Pressable>}</View>
 {onPress?<Pressable accessibilityRole="button" accessibilityLabel={`Abrir publicación de ${item.author.name}`} onPress={onPress} style={{gap:15}}>{body}</Pressable>:body}
 <View style={[u.row,{gap:20,paddingTop:9,borderTopWidth:1,borderTopColor:colors.line}]}>{onLike&&item.permissions?.like?<Pressable accessibilityRole="button" accessibilityLabel={item.liked?'Quitar Me gusta':'Dar Me gusta'} accessibilityState={{selected:!!item.liked}} disabled={disabled} onPress={onLike} style={[u.row,{gap:7,minHeight:32}]}><Heart size={18} color={item.liked?'#ff7fa6':colors.muted} fill={item.liked?'#ff7fa6':'transparent'} accessible={false}/><Text style={[u.caption,item.liked&&{color:'#ff7fa6'}]}>{item.reaction_count} Me gusta</Text></Pressable>:<View style={[u.row,{gap:6}]}><Heart size={16} color={colors.muted} accessible={false}/><Text style={u.caption}>{item.reaction_count} Me gusta</Text></View>}{onPress?<Pressable accessibilityRole="button" accessibilityLabel="Ver conversación" onPress={onPress} style={[u.row,{gap:7,minHeight:32}]}><MessageCircle size={17} color={colors.muted}/><Text style={u.caption}>{item.comment_count} comentarios</Text></Pressable>:<View style={[u.row,{gap:6}]}><MessageCircle size={16} color={colors.muted} accessible={false}/><Text style={u.caption}>{item.comment_count} comentarios</Text></View>}</View></Glass>;
}

export function Comments({items,depth=0}:{items:ActivityComment[];depth?:number}) {
 return <View style={{gap:20}}>{items.map(item=><View key={item.id} style={{gap:12,marginLeft:depth?14:0,borderLeftWidth:depth?1:0,borderLeftColor:colors.line,paddingLeft:depth?12:0}}><View style={[u.row,{gap:10}]}><Avatar url={item.author.avatar_url} name={item.author.name} size={30}/><View style={{gap:2}}><Text style={u.author}>{item.author.name}</Text><DateLabel value={item.date}/></View></View><Text style={u.body}>{item.text}</Text>{!!item.replies.length&&<Comments items={item.replies} depth={depth+1}/>}</View>)}</View>;
}
export const u=StyleSheet.create({
 row:{flexDirection:'row',alignItems:'center'},between:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:10},stack:{gap:20},
 button:{minHeight:52,paddingHorizontal:20,paddingVertical:14,borderRadius:16,alignItems:'center',justifyContent:'center'},primary:{backgroundColor:colors.primary},secondary:{backgroundColor:'rgba(140,190,255,.12)',borderColor:'rgba(150,205,255,.24)',borderWidth:1},buttonText:{color:'#fff',fontFamily:font.bold,fontSize:15.5,textAlign:'center',lineHeight:21},
 title:{fontFamily:font.heavy,fontSize:30,lineHeight:36,letterSpacing:-.9,color:colors.text},sectionTitle:{fontFamily:font.bold,fontSize:20,lineHeight:26,letterSpacing:-.4,color:colors.text},body:{fontFamily:font.regular,fontSize:15.5,lineHeight:23,color:colors.muted},caption:{fontFamily:font.regular,fontSize:13,lineHeight:18,color:colors.muted},link:{fontFamily:font.medium,fontSize:14.5,lineHeight:22,color:colors.mint},author:{fontFamily:font.bold,fontSize:15,lineHeight:20,color:colors.text},
 cardTitle:{fontFamily:font.bold,fontSize:19,lineHeight:25,color:colors.text,letterSpacing:-.4},tag:{fontFamily:font.medium,fontSize:12,lineHeight:16,color:'#8fdcff',backgroundColor:'rgba(69,200,255,.14)',paddingHorizontal:10,paddingVertical:5,borderRadius:10,overflow:'hidden'},
 courseBody:{padding:18,paddingTop:14,gap:15},courseArt:{width:'100%',backgroundColor:'#0a2a66',alignItems:'center',justifyContent:'center'},
 track:{borderRadius:8,backgroundColor:'rgba(140,190,255,.16)',overflow:'hidden'},percent:{fontFamily:font.bold,fontSize:14,color:colors.text},
 postCard:{padding:16,gap:14},postText:{fontFamily:font.regular,fontSize:15.5,lineHeight:23,color:'#dbe7fb'},postImage:{width:'100%',aspectRatio:16/9,borderRadius:14,backgroundColor:colors.raised},
});
