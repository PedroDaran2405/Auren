import React, { useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { AurenApi, Ruta } from '@auren/api-client';
import { Check, ChevronRight, TriangleAlert } from './icons';
import { Glass, Press, colors as c, success, tap } from './glass';
import { Button, font, u } from './ui';
import { Cover, Faq, Numbered, Segments, Slider, openWeb } from './kit';
import { Feedback, f } from './Forms';
import YouTubePlayer from './YouTubePlayer';
import { art, checklist, devices, fill, guides, rules, type GuideId } from './inversiones';

const usd=(n:number)=>`${n<0?'−':''}$${Math.abs(Math.round(n)).toLocaleString('es-MX')}`;
const signed=(n:number)=>`${n>0?'+':n<0?'−':''}${Math.abs(n)}%`;
export default function InvestScreen({ruta,onGuide,onSignals}:{ruta:Ruta|null;onGuide:(id:GuideId)=>void;onSignals:()=>void}) {
 const big=(id:GuideId)=><Press key={id} accessibilityLabel={guides[id].short} onPress={()=>onGuide(id)} style={i.big}><Image source={guides[id].art} style={[StyleSheet.absoluteFill,{width:'100%',height:'100%'}]} resizeMode="cover" accessible={false}/><LinearGradient colors={['rgba(0,9,28,0)','rgba(0,9,28,.9)']} locations={[.2,1]} style={StyleSheet.absoluteFill}/><View style={[u.row,{padding:18,gap:12}]}><View style={{flex:1,gap:2}}><Text style={u.cardTitle}>{guides[id].short}</Text><Text style={[u.caption,{color:'#cfdef6'}]}>{guides[id].tag}</Text></View><ChevronRight size={22} color="#fff"/></View></Press>;
 return <View style={u.stack}><View style={{gap:6}}><Text accessibilityRole="header" style={u.title}>Inversiones</Text><Text style={u.body}>Entiende cada camino y sus riesgos antes de poner dinero.</Text></View>
  {big('copia')}
  <Press accessibilityLabel="Canal de señales" onPress={onSignals} style={i.big}><Image source={art.senales} style={[StyleSheet.absoluteFill,{width:'100%',height:'100%'}]} resizeMode="cover" accessible={false}/><LinearGradient colors={['rgba(0,9,28,0)','rgba(0,9,28,.9)']} locations={[.2,1]} style={StyleSheet.absoluteFill}/><View style={[u.row,{padding:18,gap:12}]}><View style={{flex:1,gap:2}}><Text style={u.cardTitle}>Canal de señales</Text><Text style={[u.caption,{color:'#cfdef6'}]}>{ruta?.signals.open?'Las señales de Auren, dentro de la app':ruta?.signals.waiting?'Estás en la lista de espera':'Entra a la lista de espera'}</Text></View><ChevronRight size={22} color="#fff"/></View></Press>
  {big('fondeo')}{big('algoritmos')}
  <Text style={[u.sectionTitle,{marginTop:6}]}>Prepárate para empezar</Text>{big('operar')}{big('deposito')}
  <Risk text={guides.copia.risk}/></View>;
}
function Risk({text}:{text:string}){return <View style={[u.row,{gap:10,alignItems:'flex-start',paddingHorizontal:4}]}><TriangleAlert size={17} color={c.muted} style={{marginTop:1}}/><Text style={[u.caption,{flex:1}]}>{text}</Text></View>;}
export function GuideScreen({id,ruta,api,onDone,busy}:{id:GuideId;ruta:Ruta|null;api:AurenApi;onDone?:()=>void;busy:boolean}) {
 const d=guides[id],partner=d.partner?ruta?.partners[d.partner]:undefined,video=ruta?.videos?.[id];
 const step=id==='operar'?'equipo':'cuenta',done=ruta?.steps.find(x=>x.id===step)?.done;
 return <View style={[u.stack,{gap:28}]}>{video?<View style={{gap:18}}><YouTubePlayer id={video}/><View style={{gap:8}}><Text accessibilityRole="header" style={u.title}>{d.title}</Text><Text style={u.body}>{d.lead}</Text></View></View>:<Cover source={d.art} title={d.title} text={d.lead} height={330}/>}
  {partner&&d.partnerLabel&&(partner.url?<Button onPress={()=>openWeb(partner.url!)}>{fill(d.partnerLabel,ruta?.partners)}</Button>:<Button disabled onPress={()=>{}}>Muy pronto</Button>)}
  {d.extra&&<View style={{gap:14}}><View style={{gap:5}}><Text style={u.sectionTitle}>{d.extra.title}</Text><Text style={u.body}>{d.extra.text}</Text></View>{d.extra.kind==='copia'?<CopySim/>:d.extra.kind==='fondeo'?<FundingSim/>:d.extra.kind==='reglas'?<Rules/>:d.extra.kind==='equipos'?<Devices/>:<Checklist/>}</View>}
  {d.steps.map(s=><View key={s.title} style={{gap:16}}><View style={{gap:5}}><Text style={u.sectionTitle}>{s.title}</Text>{!!s.text&&<Text style={u.body}>{s.text}</Text>}</View><Numbered items={s.items}/></View>)}
  {id==='operar'&&<Button secondary onPress={()=>openWeb('https://es.tradingview.com/')}>Abrir TradingView</Button>}
  {id==='algoritmos'&&<Strategy api={api}/>}
  <View style={{gap:14}}><Text style={u.sectionTitle}>Preguntas frecuentes</Text><Faq items={d.faq}/></View>
  {onDone&&(id==='operar'||id==='deposito')&&<Button disabled={busy||done} onPress={onDone}>{done?'Paso terminado':id==='operar'?'Ya quedaron mis herramientas':'Ya abrí mi cuenta'}</Button>}
  <Risk text={d.risk}/></View>;
}
function CopySim(){
 const [cap,setCap]=useState(500),[mov,setMov]=useState(-10),[stop,setStop]=useState(20);
 const m=Math.max(mov,-stop),cut=mov< -stop,tone=(n:number)=>({color:n<0?c.down:n>0?c.up:c.muted});
 return <Glass style={{padding:18,gap:16}}><View style={[u.row,{gap:10}]}>{[['Estrategia',10000*(1+mov/100),mov],['Tu cuenta',cap*(1+m/100),m]].map(([l,v,p])=><View key={l} style={i.result}><Text style={u.caption}>{l}</Text><Text style={i.amount}>{usd(Number(v))}</Text><Text style={[u.author,tone(Number(p))]}>{signed(Number(p))}</Text></View>)}</View>
  <Text accessibilityLiveRegion="polite" style={[u.body,{color:c.text}]}>{cut?`La estrategia siguió bajando, pero tu límite detuvo la copia cerca de −${stop}%. Perdiste ${usd(-cap*m/100)}.`:m<0?`Tu cuenta baja en la misma proporción: ${usd(-cap*m/100)} menos.`:m>0?`Tu cuenta sube en la misma proporción: ${usd(cap*m/100)} más.`:'Sin movimiento, tu cuenta se queda igual.'}</Text>
  <Slider label="Tu cuenta" display={usd(cap)} min={100} max={5000} step={100} value={cap} onChange={setCap}/><Slider label="La estrategia sube o baja" display={signed(mov)} min={-30} max={30} step={1} value={mov} onChange={setMov}/><Slider label="Tu límite de pérdida" display={`${stop}%`} min={5} max={50} step={5} value={stop} onChange={setStop}/>
  <Text style={u.caption}>Ejemplo sin comisiones ni diferencias de precio. En la vida real tu resultado puede ser distinto al de la estrategia.</Text></Glass>;
}
function FundingSim(){
 const [size,setSize]=useState(25000),[risk,setRisk]=useState(1),day=Math.floor(5/risk+1e-9),total=Math.floor(10/risk+1e-9);
 const box=(l:string,p:number,n:number,when:string)=><View style={i.result}><Text style={u.caption}>{l}</Text><Text style={i.amount}>{usd(size*p)}</Text><Text style={[u.caption,{color:c.text}]}>{n===1?'1 pérdida':`${n} pérdidas seguidas`} {when}</Text><View style={{flexDirection:'row',flexWrap:'wrap',gap:3,marginTop:4}}>{Array.from({length:n},(_,j)=><View key={j} style={i.tick}/>)}</View></View>;
 return <Glass style={{padding:18,gap:16}}><View style={{flexDirection:'row',gap:10}}>{box('Límite del día',.05,day,'en un día')}{box('Límite total',.1,total,'en total')}</View>
  <Text accessibilityLiveRegion="polite" style={[u.body,{color:c.text}]}>Con {risk}% arriesgas {usd(size*risk/100)} en cada operación. {risk>=2?'Una mala racha corta te deja fuera.':risk<=.5?'Tienes mucho espacio para equivocarte y seguir.':'Tienes espacio para una mala racha normal.'}</Text>
  <Slider label="Tamaño de la evaluación" display={usd(size)} min={5000} max={100000} step={5000} value={size} onChange={setSize}/><Slider label="Riesgo por operación" display={`${risk}%`} min={.25} max={3} step={.25} value={risk} onChange={setRisk}/>
  <Text style={u.caption}>Usamos 5% de pérdida diaria y 10% de pérdida total, límites comunes en evaluaciones de dos fases. Revisa siempre las reglas vigentes de la empresa.</Text></Glass>;
}
function Rules(){
 const [tab,setTab]=useState('entrada'),r=rules.find(x=>x.id===tab)!;
 return <View style={{gap:12}}><Segments label="Partes de una estrategia" items={rules} value={tab} onChange={setTab}/><Glass style={{padding:18,gap:14}}><View style={{gap:4}}><Text style={u.caption}>Como lo dices</Text><Text style={[u.cardTitle,{fontSize:18}]}>“{r.say}”</Text></View><View style={{height:1,backgroundColor:c.line}}/><View style={{gap:10}}><Text style={u.caption}>Como lo entiende un algoritmo</Text>{r.means.map(t=><Point key={t} text={t}/>)}</View></Glass><Text style={u.caption}>Son ejemplos para explicar cómo se escribe una regla. No son una recomendación para operar.</Text></View>;
}
export function Point({text}:{text:string}){return <View style={{flexDirection:'row',gap:10}}><View style={{marginTop:3}}><Check size={17} color={c.mint}/></View><Text style={[u.body,{flex:1,color:'#dbe7fb'}]}>{text}</Text></View>;}
function Devices(){
 const [tab,setTab]=useState(Platform.OS==='android'?'android':'iphone'),d=devices.find(x=>x.id===tab)!;
 return <View style={{gap:12}}><Segments label="Elige tu equipo" items={devices} value={tab} onChange={setTab}/><Glass style={{padding:18,gap:18}}><Numbered items={d.steps.map(t=>[t,''])}/><Button secondary onPress={()=>openWeb(d.url)}>{d.button}</Button></Glass></View>;
}
function Checklist(){
 const [on,setOn]=useState<number[]>([]),all=on.length===checklist.length;
 return <Glass style={{paddingVertical:6}}>{checklist.map((t,n)=>{const yes=on.includes(n);return <Pressable key={t} accessibilityRole="checkbox" accessibilityLabel={t} accessibilityState={{checked:yes}} aria-checked={yes} onPress={()=>{if(!yes&&on.length===checklist.length-1)success();else tap();setOn(old=>yes?old.filter(x=>x!==n):[...old,n]);}} style={[u.row,{gap:13,paddingHorizontal:17,paddingVertical:12,minHeight:52}]}><View style={[i.box,yes&&{backgroundColor:c.primary,borderColor:'#4a97ff'}]}>{yes&&<Check size={16} color="#fff"/>}</View><Text style={[u.body,{flex:1,color:yes?c.text:c.muted}]}>{t}</Text></Pressable>;})}<Text accessibilityLiveRegion="polite" style={[u.author,{padding:17,paddingTop:8,color:all?c.up:c.muted}]}>{all?'Listo. Ya puedes hacer tu depósito con calma.':on.length?`Llevas ${on.length} de ${checklist.length}.`:'Marca los cinco puntos antes de continuar.'}</Text></Glass>;
}
function Strategy({api}:{api:AurenApi}){
 const [platform,setPlatform]=useState('MetaTrader 5'),[ready,setReady]=useState('Más o menos'),[text,setText]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[sent,setSent]=useState(false);
 const pick=(list:string[],value:string,set:(s:string)=>void)=><View style={f.chips}>{list.map(x=><Pressable key={x} accessibilityRole="radio" accessibilityState={{checked:value===x}} aria-checked={value===x} onPress={()=>{tap();set(x);}} style={[f.chip,value===x&&f.selected]}><Text style={[f.chipText,value===x&&f.selectedText]}>{x}</Text></Pressable>)}</View>;
 if(sent)return <Glass style={{padding:20,gap:8}}><Text style={u.sectionTitle}>Recibimos tu estrategia</Text><Text style={u.body}>El equipo de Auren la va a revisar y te escribirá al correo de tu cuenta.</Text></Glass>;
 return <Glass style={{padding:18,gap:16}}><View style={{gap:5}}><Text style={u.sectionTitle}>Cuéntanos tu estrategia</Text><Text style={u.body}>Con esto sabemos si se puede automatizar y qué falta definir. Solo la ve el equipo de Auren.</Text></View><Text style={u.author}>¿Dónde operas?</Text>{pick(['MetaTrader 5','MetaTrader 4','TradingView','Otra'],platform,setPlatform)}<Text style={u.author}>¿Tienes tus reglas por escrito?</Text>{pick(['Sí, completas','Más o menos','Todavía no'],ready,setReady)}<TextInput accessibilityLabel="Cuéntanos cómo operas" placeholder="Cuándo entras, cuándo sales y cuánto arriesgas." placeholderTextColor={c.muted} multiline maxLength={3000} value={text} onChangeText={setText} editable={!busy} style={[f.input,{minHeight:130,textAlignVertical:'top'}]}/><Feedback error={error} busy={busy}/><Button disabled={busy||text.trim().length<20} onPress={()=>{setBusy(true);setError('');api.sendStrategy({platform,rules:ready,text}).then(()=>{success();setSent(true);}).catch(e=>setError(e instanceof Error?e.message:'No pudimos enviarla. Intenta de nuevo.')).finally(()=>setBusy(false));}}>Enviar mi estrategia</Button></Glass>;
}
const i=StyleSheet.create({big:{height:168,borderRadius:24,overflow:'hidden',justifyContent:'flex-end',borderWidth:1,borderColor:'rgba(150,205,255,.22)',backgroundColor:c.raised},result:{flex:1,gap:3,padding:14,borderRadius:16,backgroundColor:'rgba(2,14,42,.5)',borderWidth:1,borderColor:c.line},amount:{fontFamily:font.heavy,fontSize:23,lineHeight:30,letterSpacing:-.6,color:c.text},tick:{width:6,height:16,borderRadius:3,backgroundColor:c.mint},box:{width:26,height:26,borderRadius:9,borderWidth:1.5,borderColor:'rgba(150,205,255,.45)',alignItems:'center',justifyContent:'center'}});
