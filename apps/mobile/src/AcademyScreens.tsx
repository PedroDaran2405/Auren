import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Course, Lesson, LockedCourse } from '@auren/api-client';
import { BookOpen, Check, ChevronRight, FileText, LockKeyhole, Play } from './icons';
import { Button, CourseArt, CourseCard, ProgressBar, colors as c, font, u } from './ui';
import { Glass, tap } from './glass';
import { Chips } from './kit';
import { SearchBox } from './Forms';
import Video from './Video';
import YouTubePlayer from './YouTubePlayer';
type Filter='all'|'started'|'done';
export function CatalogScreen({courses,locked,search,filter,busy,error,more,onSearch,onFilter,onCourse,onResume,onMore}:{courses:Course[];locked:LockedCourse[];search:string;filter:Filter;busy:boolean;error:string;more:boolean;onSearch:(s:string)=>void;onFilter:(f:Filter)=>void;onCourse:(id:number)=>void;onResume:(id:number)=>void;onMore:()=>void}) {
 const closed=filter==='all'?locked.filter(x=>x.title.toLocaleLowerCase('es').includes(search.toLocaleLowerCase('es'))):[];
 return <View style={u.stack}><Text accessibilityRole="header" style={u.title}>Mis cursos</Text><SearchBox value={search} onChange={onSearch} placeholder="Buscar un curso" label="Buscar en mis cursos"/><Chips items={[{id:'all',label:'Todos'},{id:'started',label:'En progreso'},{id:'done',label:'Terminados'}]} value={filter} onChange={onFilter}/>
  {courses.map(item=><CourseCard key={item.id} course={item} onPress={()=>onCourse(item.id)} onContinue={()=>onResume(item.id)}/>)}
  {!courses.length&&!closed.length&&!busy&&!error&&<Glass style={s.empty}><BookOpen size={30} color={c.mint}/><Text style={u.sectionTitle}>{search?'Sin resultados':filter==='done'?'Aún no terminas ninguno':'Aún no empiezas ninguno'}</Text><Text style={[u.body,{textAlign:'center'}]}>{search?'Prueba con otra palabra.':'Elige un curso en “Todos” y avanza a tu ritmo.'}</Text></Glass>}
  {more&&<Button secondary disabled={busy} onPress={onMore}>Ver más cursos</Button>}
  {!!closed.length&&<><View style={{gap:5,marginTop:6}}><Text style={u.sectionTitle}>Con la membresía</Text><Text style={u.body}>Cuesta 10 USD al mes e incluye todos los cursos.</Text></View>{closed.map(x=><Glass key={x.id}><View style={{opacity:.6}}><CourseArt url={x.image_url} ratio={2.1}/></View><View style={{padding:18,gap:7}}><View style={[u.row,{gap:10}]}><Text style={[u.cardTitle,{flex:1}]}>{x.title}</Text><LockKeyhole size={19} color={c.muted}/></View>{!!x.summary&&<Text numberOfLines={2} style={u.body}>{x.summary}</Text>}</View></Glass>)}</>}
 </View>;
}
function LessonList({course,active,busy,onLesson}:{course:Course;active?:number;busy:boolean;onLesson:(id:number)=>void}) {
 if(!course.lessons?.length)return <Glass style={s.empty}><BookOpen size={28} color={c.muted}/><Text style={u.body}>Las clases de este curso se publicarán pronto.</Text></Glass>;
 return <Glass>{course.lessons.map((item,index)=>{const now=active===item.id;return <Pressable key={item.id} accessibilityRole="button" accessibilityLabel={`Clase ${index+1}: ${item.title}${item.completed?', terminada':''}`} accessibilityState={{selected:now,disabled:!item.available}} disabled={!item.available||busy} onPress={()=>{tap();onLesson(item.id);}} style={({pressed})=>[s.lessonRow,index>0&&{borderTopWidth:1,borderTopColor:c.line},now&&{backgroundColor:'rgba(70,140,255,.2)'},pressed&&{opacity:.7}]}><View style={[s.lessonNumber,item.completed&&{backgroundColor:'rgba(78,227,160,.18)',borderColor:'rgba(78,227,160,.5)'},now&&!item.completed&&{borderColor:c.mint}]}>{item.completed?<Check size={17} color={c.up}/>:!item.available?<LockKeyhole size={15} color={c.muted}/>:now?<Play size={13} color={c.mint} fill={c.mint}/>:<Text style={s.lessonDigit}>{index+1}</Text>}</View><View style={{flex:1,gap:2}}><Text style={u.author}>{item.title}</Text>{(!item.available||now)&&<Text style={u.caption}>{now?'Estás aquí':'Termina las anteriores para abrirla'}</Text>}</View>{item.available&&!now&&<ChevronRight size={18} color={c.muted}/>}</Pressable>;})}</Glass>;
}
export function CourseScreen({course,busy,onLesson,onResume}:{course:Course;busy:boolean;onLesson:(id:number)=>void;onResume:()=>void}) {
 return <View style={u.stack}><View style={s.courseHero}><CourseArt url={course.image_url}/></View><View style={{gap:8}}><Text accessibilityRole="header" style={u.title}>{course.title}</Text><Text style={u.caption}>{course.access.label} · {course.lessons?.length??0} clases</Text>{!!course.summary&&<Text style={u.body}>{course.summary}</Text>}</View>{!!course.lessons?.length&&<Glass strong style={{padding:18,gap:16}}><ProgressBar course={course}/>{course.lessons.some(l=>l.available)&&<Button disabled={busy} onPress={onResume}>{course.progress.percent===100?'Repasar curso':course.progress.completed?'Continuar donde me quedé':'Empezar curso'}</Button>}</Glass>}<Text style={u.sectionTitle}>Clases</Text><LessonList course={course} busy={busy} onLesson={onLesson}/></View>;
}
export function LessonScreen({course,lesson,busy,onLesson,onComplete,onVisit}:{course:Course;lesson:Lesson;busy:boolean;onLesson:(id:number)=>void;onComplete:()=>void;onVisit:()=>void}) {
 const index=course.lessons?.findIndex(x=>x.id===lesson.id)??-1,next=course.lessons?.slice(index+1).find(x=>x.available),hasContent=!!lesson.text.trim()||!!lesson.video;
 return <View style={u.stack}>
  {lesson.video?.kind==='youtube'&&lesson.video.video_id?<YouTubePlayer key={lesson.id} id={lesson.video.video_id}/>:lesson.video?.kind==='direct'&&lesson.video.url?<Video key={lesson.id} url={lesson.video.url}/>:lesson.video?<Glass style={{padding:18,gap:14}}><Text style={u.body}>El video de esta clase se ve en el sitio de Auren.</Text><Button compact secondary onPress={onVisit}>Ver la clase en el sitio</Button></Glass>:null}
  <View style={{gap:7}}><Text style={[u.caption,lesson.completed&&{color:c.up}]}>Clase {index+1} de {course.lessons?.length??0}{lesson.completed?' · Terminada':''}</Text><Text accessibilityRole="header" style={u.title}>{lesson.title}</Text></View>
  {!!lesson.text.trim()&&<Text selectable style={s.lessonText}>{lesson.text.trim().replace(/\n\s*\n+/g,'\n\n')}</Text>}{!hasContent&&<Glass style={s.empty}><FileText size={30} color={c.muted}/><Text style={u.sectionTitle}>Esta clase se está preparando</Text><Text style={[u.body,{textAlign:'center'}]}>Aún no tiene contenido. Puedes seguir con las demás.</Text></Glass>}
  {!lesson.completed&&hasContent&&(lesson.completion_mode==='app'?<Button disabled={busy} onPress={onComplete}>{next?'Terminé, ir a la siguiente':'Marcar como terminada'}</Button>:<View style={{gap:12}}><Text style={u.body}>Esta clase tiene una actividad que se termina en el sitio de Auren.</Text><Button onPress={onVisit}>Abrir la actividad</Button></View>)}
  {(lesson.completed||!hasContent)&&next&&<Button disabled={busy} onPress={()=>onLesson(next.id)}>Siguiente clase</Button>}
  <Text style={u.sectionTitle}>Clases de este curso</Text><LessonList course={course} active={lesson.id} busy={busy} onLesson={onLesson}/>
 </View>;
}
const s=StyleSheet.create({empty:{alignItems:'center',padding:26,gap:12},courseHero:{borderRadius:24,overflow:'hidden',borderWidth:1,borderColor:'rgba(150,205,255,.22)'},lessonRow:{flexDirection:'row',alignItems:'center',gap:13,paddingHorizontal:16,paddingVertical:14,minHeight:62},lessonNumber:{width:34,height:34,borderWidth:1,borderColor:'rgba(130,195,255,.3)',borderRadius:17,alignItems:'center',justifyContent:'center'},lessonDigit:{fontFamily:font.bold,fontSize:14,color:c.muted},lessonText:{fontFamily:font.regular,fontSize:16.5,lineHeight:27,color:'#dbe7fb'}});
