import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { PathId, Ruta, StepId } from '@auren/api-client';
import { Check, ChevronRight } from './icons';
import { Glass, Press, colors as c, tap } from './glass';
import { Button, Track, font, u } from './ui';
import { Cover, Faq } from './kit';
import YouTubePlayer from './YouTubePlayer';
import { art, fill, type GuideId } from './inversiones';

export const stepText:Record<StepId,[string,string]>={
 curso:['Mira el curso cero','Son clases cortas y gratis. Te explican cómo funciona Auren, qué es el trading y qué es un bróker.'],
 camino:['Elige tu camino','Escoge por dónde quieres empezar. Puedes cambiarlo cuando quieras.'],
 cuenta:['Abre tu cuenta','La abres a tu nombre y tú conservas el acceso. Auren nunca recibe tu dinero.'],
 equipo:['Deja listas tus herramientas','Instala MetaTrader en tu teléfono y en tu computadora, y crea tu cuenta de TradingView.'],
 comunidad:['Preséntate en la comunidad','Sube tu foto y publica tu primer mensaje: quién eres y qué quieres aprender.']};
const paths:[PathId,string,string][]=[['propio','Operar con mi dinero','Abres tu cuenta en {broker} y decides cada operación.'],['copy','Copiar una estrategia','Tu cuenta repite lo que hace otro trader.'],['fondeo','Buscar una cuenta de fondeo','Pasas una evaluación con reglas de riesgo.']];
const next:Record<PathId,[string,GuideId]>={propio:['Ver cómo hacer mi depósito','deposito'],copy:['Ver cómo conectarme','copia'],fondeo:['Ver cómo funciona el fondeo','fondeo']};
const faq:[string,string][]=[['¿Tengo que depositar dinero para empezar?','No. Puedes ver el curso cero, preparar tus herramientas y practicar en una cuenta demo sin depositar nada.'],['¿Qué son los Credits?','Son los puntos de Auren. Los ganas por aprender y participar, y te ayudan a subir de nivel. No son dinero y no se dan por depositar.'],['¿Puedo cambiar de camino después?','Sí. Regresa al paso 2 y elige otro. Lo que ya terminaste se conserva.']];
/** Five segments, one per step. */
export function StepBar({ruta}:{ruta:Ruta}) {
 const n=ruta.steps.filter(x=>x.done).length;
 return <View accessibilityRole="progressbar" accessibilityLabel="Avance de tus primeros pasos" accessibilityValue={{min:0,max:ruta.steps.length,now:n}} aria-valuemin={0} aria-valuemax={ruta.steps.length} aria-valuenow={n} style={{flexDirection:'row',gap:5}}>{ruta.steps.map((x,i)=><View key={x.id} style={[s.seg,i<n&&{backgroundColor:c.mint}]}/>)}</View>;
}
type Props={ruta:Ruta;busy:boolean;onSave:(step:'camino'|'cuenta'|'equipo',value:string)=>void;onCourse:()=>void;onGuide:(id:GuideId)=>void;onCommunity:()=>void;onPhoto:()=>void;onCourses:()=>void};
export default function StepsScreen({ruta,busy,onSave,onCourse,onGuide,onCommunity,onPhoto,onCourses}:Props) {
 const done=ruta.steps.filter(x=>x.done).length,now=ruta.steps.find(x=>!x.done)?.id;
 const toggle=(id:'cuenta'|'equipo',ok:boolean)=><Pressable accessibilityRole="checkbox" accessibilityLabel={ok?'Marcar como pendiente':'Ya lo hice'} accessibilityState={{checked:ok}} aria-checked={ok} disabled={busy} onPress={()=>{tap();onSave(id,ok?'0':'1');}} style={[s.done,ok&&{borderColor:'rgba(78,227,160,.5)',backgroundColor:'rgba(78,227,160,.12)'}]}><Check size={17} color={ok?c.up:c.muted}/><Text style={[u.author,{color:ok?c.up:c.text}]}>{ok?'Hecho':'Ya lo hice'}</Text></Pressable>;
 return <View style={[u.stack,{gap:18}]}>
  {ruta.videos?.pasos?<><YouTubePlayer id={ruta.videos.pasos}/><Text accessibilityRole="header" style={u.title}>Tus primeros pasos</Text></>:<Cover source={art.pasos} title="Tus primeros pasos" text="Son cinco. Hazlos en orden y a tu ritmo: tu avance se guarda solo." height={250}/>}
  <Glass style={{padding:18,gap:13}}><Text accessibilityLiveRegion="polite" style={u.author}>{done===5?'Terminaste tus primeros pasos':`${done} de 5 pasos`}</Text><StepBar ruta={ruta}/>{done===5&&<><Text style={u.body}>Ya tienes las bases y tu entorno listo. Practica en demo antes de usar dinero real.</Text><Button onPress={onCourses}>Ver los cursos</Button></>}</Glass>
  {ruta.steps.map((step,i)=>{const [title,text]=stepText[step.id],ok=step.done,is=step.id===now,path=ruta.path??'propio';return <Glass key={step.id} strong={is} style={[{padding:18,gap:14},is&&{borderColor:'rgba(110,190,255,.6)'}]}>
   <View style={{flexDirection:'row',gap:14}}><View style={[s.num,ok&&{backgroundColor:'rgba(78,227,160,.18)',borderColor:'rgba(78,227,160,.5)'}]}>{ok?<Check size={18} color={c.up}/>:<Text style={s.numText}>{i+1}</Text>}</View><View style={{flex:1,gap:4}}><Text style={u.cardTitle}>{title}</Text><Text style={u.body}>{text}</Text></View></View>
   {step.id==='curso'&&!ok&&ruta.classes.total>0&&<View style={{gap:8}}><Track percent={ruta.classes.done/ruta.classes.total*100} label="Clases vistas"/><Text style={u.caption}>{ruta.classes.done} de {ruta.classes.total} clases</Text></View>}
   {step.id==='camino'&&<View accessibilityRole="radiogroup" style={{gap:8}}>{paths.map(([id,t,d])=>{const on=ruta.path===id;return <Press key={id} accessibilityRole="radio" accessibilityLabel={t} accessibilityState={{checked:on}} aria-checked={on} disabled={busy} onPress={()=>onSave('camino',id)} style={[s.path,on&&{borderColor:c.mint,backgroundColor:'rgba(69,200,255,.14)'}]}><View style={[s.radio,on&&{borderColor:c.mint}]}>{on&&<View style={s.dot}/>}</View><View style={{flex:1,gap:2}}><Text style={u.author}>{t}</Text><Text style={u.caption}>{fill(d,ruta.partners)}</Text></View></Press>;})}</View>}
   {step.id==='comunidad'&&!ok&&<View style={{gap:9}}>{([['Tu foto de perfil',ruta.photo],['Tu primera publicación',ruta.post]] as const).map(([t,y])=><View key={t} style={[u.row,{gap:10}]}><View style={[s.mini,y&&{backgroundColor:c.up,borderColor:c.up}]}>{y&&<Check size={13} color={c.bg}/>}</View><Text style={[u.body,y&&{color:c.text}]}>{t}</Text></View>)}</View>}
   {step.id==='curso'&&<Button compact secondary={!is} disabled={busy} onPress={onCourse}>{ok?'Volver a ver':ruta.classes.done?'Seguir con el curso':'Ir al curso'}</Button>}
   {step.id==='cuenta'&&<><Button compact secondary={!is} onPress={()=>onGuide(next[path][1])}>{next[path][0]}</Button>{toggle('cuenta',ok)}</>}
   {step.id==='equipo'&&<><Button compact secondary={!is} onPress={()=>onGuide('operar')}>Preparar mis herramientas</Button>{toggle('equipo',ok)}</>}
   {step.id==='comunidad'&&!ok&&<Button compact secondary={!is} onPress={ruta.photo?onCommunity:onPhoto}>{ruta.photo?'Escribir mi presentación':'Subir mi foto'}</Button>}
   {step.credits>0&&<Text style={[u.caption,{color:ok?c.up:c.mint}]}>{ok?'Ganaste':'Ganas'} {step.credits} Credits</Text>}
  </Glass>;})}
  <Text style={[u.sectionTitle,{marginTop:8}]}>Preguntas frecuentes</Text><Faq items={faq}/>
 </View>;
}
/** Home card: where you are and the one thing that comes next. */
export function StepsCard({ruta,onPress}:{ruta:Ruta;onPress:()=>void}) {
 const step=ruta.steps.find(x=>!x.done);if(!step)return null;
 const n=ruta.steps.filter(x=>x.done).length;
 return <Press accessibilityLabel="Ver mis primeros pasos" onPress={onPress}><Glass strong style={{padding:18,gap:14,borderColor:'rgba(110,190,255,.45)'}}><View style={u.between}><Text style={u.sectionTitle}>Tus primeros pasos</Text><Text style={u.caption}>{n} de {ruta.steps.length}</Text></View><StepBar ruta={ruta}/><View style={[u.row,{gap:12}]}><View style={{flex:1,gap:2}}><Text style={u.caption}>Sigue</Text><Text style={u.author}>{stepText[step.id][0]}</Text></View><ChevronRight size={22} color={c.mint}/></View></Glass></Press>;
}
const s=StyleSheet.create({seg:{flex:1,height:7,borderRadius:7,backgroundColor:'rgba(140,190,255,.2)'},num:{width:38,height:38,borderRadius:19,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(70,140,255,.24)',borderWidth:1,borderColor:'rgba(130,195,255,.4)'},numText:{fontFamily:font.bold,fontSize:16,color:'#d7ebff'},path:{flexDirection:'row',alignItems:'center',gap:13,padding:14,borderRadius:16,borderWidth:1,borderColor:c.line,backgroundColor:'rgba(2,14,42,.45)'},radio:{width:22,height:22,borderRadius:11,borderWidth:2,borderColor:'rgba(150,205,255,.45)',alignItems:'center',justifyContent:'center'},dot:{width:10,height:10,borderRadius:5,backgroundColor:c.mint},done:{flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8,minHeight:46,borderRadius:16,borderWidth:1,borderColor:c.line},mini:{width:20,height:20,borderRadius:10,borderWidth:1.5,borderColor:'rgba(150,205,255,.45)',alignItems:'center',justifyContent:'center'}});
