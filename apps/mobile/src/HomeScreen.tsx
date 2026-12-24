import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { Activity, BlogCard, Course, Identity, Ruta } from '@auren/api-client';
import { ChevronRight } from './icons';
import { ActivityCard, Avatar, Button, CourseArt, ProgressBar, colors as c, font, u } from './ui';
import { Glass, Press } from './glass';
import { StepsCard } from './StepsScreen';
import { BlogTile } from './BlogScreens';
import { art, guides, type GuideId } from './inversiones';
type Props={user:Identity;ruta:Ruta|null;course?:Course;posts:Activity[];articles:BlogCard[];communityError:string;busy:boolean;onCourses:()=>void;onCommunity:()=>void;onSteps:()=>void;onGuide:(id:GuideId)=>void;onInvest:()=>void;onSignals:()=>void;onBlog:()=>void;onArticle:(x:BlogCard)=>void;onCourse:(id:number)=>void;onResume:(id:number)=>void;onPost:(id:number)=>void;onLevel:()=>void;onProfile:()=>void};
function Head({title,onPress}:{title:string;onPress:()=>void}) {
 return <Pressable accessibilityRole="button" accessibilityLabel={`Ver ${title.toLowerCase()}`} onPress={onPress} style={[u.between,{minHeight:44,marginBottom:-6}]}><Text style={u.sectionTitle}>{title}</Text><ChevronRight size={21} color={c.muted}/></Pressable>;
}
export default function HomeScreen(p:Props) {
 const {user,course}=p,rank=user.gamification?.rank,seen=new Set<string>();
 const shelf=[{key:'copia',label:guides.copia.short,image:guides.copia.art,go:()=>p.onGuide('copia')},{key:'senales',label:'Señales',image:art.senales,go:p.onSignals},{key:'fondeo',label:'Fondeo',image:guides.fondeo.art,go:()=>p.onGuide('fondeo')},{key:'algoritmos',label:'Algoritmos',image:guides.algoritmos.art,go:()=>p.onGuide('algoritmos')}];
 // Automatic article announcements repeat what the blog shelf already shows.
 const talk=p.posts.filter(x=>x.type!=='new_blog_post'&&!seen.has(x.text)&&seen.add(x.text)).slice(0,2);
 return <View style={[u.stack,{gap:24}]}>
  <Press accessibilityLabel="Ver mi perfil" onPress={p.onProfile} style={[u.row,{gap:15}]}><View style={s.ring}><Avatar url={user.avatar_url} name={user.name} size={62}/></View><View style={{flex:1,gap:1}}><Text accessibilityRole="header" numberOfLines={1} style={s.hello}>Hola, {user.name.split(' ')[0]}</Text><Text style={u.body}>{rank?.current.name?`Nivel ${rank.current.name}`:'Qué bueno verte por aquí'}</Text></View></Press>
  {p.ruta&&<StepsCard ruta={p.ruta} onPress={p.onSteps}/>}
  {course&&<View style={{gap:12}}><Head title="Mis cursos" onPress={p.onCourses}/><Glass><Pressable accessibilityRole="button" accessibilityLabel={`Abrir ${course.title}`} onPress={()=>p.onCourse(course.id)}><CourseArt url={course.image_url} ratio={1.95}/><LinearGradient colors={['rgba(5,20,58,0)','rgba(5,20,58,.95)']} style={s.fade}/></Pressable><View style={{padding:18,paddingTop:2,gap:15}}><Text style={u.cardTitle}>{course.title}</Text><ProgressBar course={course}/><Button compact onPress={()=>p.onResume(course.id)}>{course.progress.completed?'Continuar donde me quedé':'Empezar curso'}</Button></View></Glass></View>}
  <View style={{gap:12}}><Head title="Inversiones" onPress={p.onInvest}/><ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.bleed} contentContainerStyle={s.shelf}>{shelf.map(x=><Press key={x.key} accessibilityLabel={x.label} onPress={x.go} style={s.tile}><Image source={x.image} resizeMode="cover" style={[StyleSheet.absoluteFill,{width:'100%',height:'100%'}]} accessible={false}/><LinearGradient colors={['rgba(0,9,28,0)','rgba(0,9,28,.88)']} locations={[.35,1]} style={StyleSheet.absoluteFill}/><Text style={[u.author,{padding:14}]}>{x.label}</Text></Press>)}</ScrollView></View>
  {user.capabilities.community&&<View style={{gap:12}}><Head title="Comunidad" onPress={p.onCommunity}/>{talk.map(x=><ActivityCard key={x.id} item={x} onPress={()=>p.onPost(x.id)}/>)}{!talk.length&&!p.busy&&<Glass style={{padding:18,gap:14}}><Text style={u.body}>{p.communityError||'Cuéntale a la comunidad qué estás aprendiendo.'}</Text><Button compact secondary onPress={p.onCommunity}>Ir a la comunidad</Button></Glass>}</View>}
  {!!p.articles.length&&<View style={{gap:12}}><Head title="Blog" onPress={p.onBlog}/><ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.bleed} contentContainerStyle={s.shelf}>{p.articles.slice(0,6).map(x=><BlogTile key={x.id} x={x} onPress={()=>p.onArticle(x)}/>)}</ScrollView></View>}
 </View>;
}
const s=StyleSheet.create({ring:{padding:3,borderRadius:40,borderWidth:2,borderColor:'rgba(120,205,255,.7)',shadowColor:'#3aa0ff',shadowOpacity:.7,shadowRadius:16,shadowOffset:{width:0,height:0}},hello:{fontFamily:font.heavy,fontSize:28,lineHeight:35,letterSpacing:-.8,color:c.text},fade:{position:'absolute',left:0,right:0,bottom:0,height:'55%'},bleed:{marginHorizontal:-20},shelf:{gap:12,paddingHorizontal:20},tile:{width:158,height:122,borderRadius:20,overflow:'hidden',justifyContent:'flex-end',borderWidth:1,borderColor:'rgba(150,205,255,.22)',backgroundColor:c.raised}});
