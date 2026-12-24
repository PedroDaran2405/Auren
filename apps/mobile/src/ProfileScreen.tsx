import React from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { Course, GamiAchievement, Identity } from '@auren/api-client';
import { BookOpen, Camera, ChevronRight, CircleHelp, Newspaper, Route, ShieldCheck, UserRound } from './icons';
import { Avatar, Button, colors as c, font, u } from './ui';
import { Glass, tap } from './glass';
import { Achievements, RankCard } from './Gamification';
import { ReleaseInfo } from './AppUpdates';
type Props={user:Identity;courses:Course[];more:boolean;busy:boolean;onPhoto:()=>void;onEdit:()=>void;onBlocked:()=>void;onLeave:()=>void;onLevel:()=>void;onAchievement:(item:GamiAchievement)=>void;onError:(message:string)=>void;onCourses:()=>void;onBlog:()=>void;onSteps:()=>void};
export default function ProfileScreen({user,courses,more,busy,onPhoto,onEdit,onBlocked,onLeave,onLevel,onAchievement,onError,onCourses,onBlog,onSteps}:Props) {
 const links=[...(user.capabilities.profile?[{t:'Editar mi perfil',icon:UserRound,go:onEdit}]:[]),{t:'Primeros pasos',icon:Route,go:onSteps},{t:'Blog',icon:Newspaper,go:onBlog},{t:'Ayuda y contacto',icon:CircleHelp,go:()=>void Linking.openURL('mailto:soporte@aurenfx.com').catch(()=>onError('Escríbenos a soporte@aurenfx.com.'))},...(user.capabilities.block?[{t:'Personas bloqueadas',icon:ShieldCheck,go:onBlocked}]:[])];
 const stats=[[`${courses.length}${more?'+':''}`,'Cursos'],[String(courses.filter(x=>x.progress.percent===100).length),'Terminados'],[String(user.gamification?.achievement_earned??0),'Logros']];
 return <View style={u.stack}>
  <Glass><View style={s.cover}>{user.cover_url?<Image source={user.cover_url} contentFit="cover" transition={200} style={StyleSheet.absoluteFill} accessible={false}/>:<LinearGradient colors={['#1f6bff','#0a2a78']} start={{x:0,y:0}} end={{x:1,y:1}} style={StyleSheet.absoluteFill}/>}<LinearGradient colors={['rgba(8,28,74,0)','rgba(8,28,74,.85)']} style={StyleSheet.absoluteFill}/></View><View style={s.body}><Pressable accessibilityRole="button" accessibilityLabel="Cambiar mi foto" disabled={busy} onPress={()=>{tap();onPhoto();}} style={s.avatar}><Avatar url={user.avatar_url} name={user.name} size={92}/><View style={s.camera}><Camera size={16} color="#fff"/></View></Pressable><View style={{gap:2}}><Text accessibilityRole="header" style={[u.title,{fontSize:26,lineHeight:33}]}>{user.name}</Text><Text style={u.caption}>{user.joined?`En Auren desde ${user.joined.slice(0,4)}`:'Miembro de Auren'}</Text></View><Pressable accessibilityRole="button" accessibilityLabel="Ver mis cursos" onPress={onCourses} style={s.stats}>{stats.map(([n,l],i)=><View key={l} style={[s.stat,i>0&&{borderLeftWidth:1,borderLeftColor:c.line}]}><Text style={s.number}>{n}</Text><Text style={u.caption}>{l}</Text></View>)}</Pressable></View></Glass>
  <RankCard rank={user.gamification?.rank} onPress={onLevel}/>
  <Achievements data={user.gamification} onPress={onAchievement}/>
  <Glass>{links.map(({t,icon:Icon,go},i)=><Pressable key={t} accessibilityRole="button" accessibilityLabel={t} onPress={()=>{tap();go();}} style={({pressed})=>[s.row,i>0&&{borderTopWidth:1,borderTopColor:c.line},pressed&&{opacity:.65}]}><Icon size={21} color={c.mint}/><Text style={s.label}>{t}</Text><ChevronRight size={18} color={c.muted}/></Pressable>)}</Glass>
  <Button secondary disabled={busy} onPress={onLeave}>Cerrar sesión</Button><ReleaseInfo busy={busy}/>
 </View>;
}
const s=StyleSheet.create({cover:{height:128,overflow:'hidden'},body:{padding:18,paddingTop:58,gap:18},avatar:{position:'absolute',top:-48,left:16,padding:4,borderRadius:52,backgroundColor:'#0b2a6b'},camera:{position:'absolute',right:0,bottom:2,width:32,height:32,borderRadius:16,alignItems:'center',justifyContent:'center',backgroundColor:c.primary,borderWidth:3,borderColor:'#0b2a6b'},stats:{flexDirection:'row',borderRadius:18,borderWidth:1,borderColor:c.line,backgroundColor:'rgba(2,14,42,.45)',paddingVertical:13},stat:{flex:1,alignItems:'center'},number:{fontFamily:font.heavy,fontSize:23,lineHeight:30,color:c.text},row:{flexDirection:'row',alignItems:'center',gap:14,paddingHorizontal:17,minHeight:56},label:{fontFamily:font.medium,fontSize:15.5,color:c.text,flex:1}});
