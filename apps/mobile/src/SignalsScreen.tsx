import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { AurenApi, Ruta, Signal, Signals } from '@auren/api-client';
import { Glass, Skeleton, colors as c } from './glass';
import { Button, DateLabel, font, u } from './ui';
import { Cover, Faq, Numbered } from './kit';
import { Feedback } from './Forms';
import { Point } from './InvestScreen';
import { art, guides } from './inversiones';

const how:[string,string][]=[['Léela completa','Revisa la entrada, el límite de pérdida y la razón. Si no la entiendes, no la tomes.'],['Compara el precio actual','Si ya se alejó mucho de la entrada, déjala pasar. Llegará otra.'],['Calcula tu tamaño','Ajusta la operación a tu cuenta para arriesgar solo una parte pequeña.'],['Coloca el límite de pérdida','Ponlo al abrir la operación y no lo alejes si el precio va en tu contra.']];
const sample:Signal={id:0,symbol:'EUR/USD',side:'compra',entry:'1.0850',stop:'1.0820',target:'1.0910',status:'abierta',status_label:'Ejemplo',reason:'El precio regresó a una zona donde ya había rebotado.',date:''};
export function SignalCard({x}:{x:Signal}) {
 const buy=x.side==='compra',tone=x.status==='objetivo'?c.up:x.status==='perdida'?c.down:c.mint;
 return <Glass style={{padding:18,gap:16}}><View style={u.between}><View style={{gap:1}}><Text style={u.cardTitle}>{x.symbol}</Text>{!!x.date&&<DateLabel value={x.date}/>}</View><Text style={[u.author,{color:tone}]}>{x.status_label}</Text></View><View style={s.grid}>{([['Dirección',buy?'Compra':'Venta',buy?c.up:c.down],['Entrada',x.entry,c.text],['Límite de pérdida',x.stop,c.text],['Objetivo',x.target,c.text]] as const).map(([l,v,color])=><View key={l} style={s.cell}><Text style={u.caption}>{l}</Text><Text selectable style={[s.value,{color}]}>{v}</Text></View>)}</View><Text style={u.body}><Text style={{color:c.text,fontFamily:font.medium}}>Por qué: </Text>{x.reason}</Text></Glass>;
}
export default function SignalsScreen({api,ruta,busy,onJoin}:{api:AurenApi;ruta:Ruta|null;busy:boolean;onJoin:()=>void}) {
 const [data,setData]=useState<Signals|null>(null),[error,setError]=useState(''),[loading,setLoading]=useState(true),alive=useRef(true);
 function load(page=1){setLoading(true);setError('');api.signals(page,true).then(x=>{if(alive.current)setData(old=>page===1||!old?x:{...x,items:[...old.items,...x.items]});}).catch(e=>{if(alive.current)setError(e instanceof Error?e.message:'No pudimos consultar las señales.');}).finally(()=>{if(alive.current)setLoading(false);});}
 useEffect(()=>{alive.current=true;load();return()=>{alive.current=false;};},[api]);
 const waiting=ruta?.signals.waiting;
 if(data?.open&&data.member)return <View style={u.stack}><View style={{gap:6}}><Text accessibilityRole="header" style={u.title}>Señales</Text><Text style={u.body}>Una señal es una idea con reglas. La decisión siempre es tuya.</Text></View><Feedback error={error} loading={loading}/>{data.items.map(x=><SignalCard key={x.id} x={x}/>)}{!data.items.length&&!loading&&<Glass style={{padding:22,gap:6}}><Text style={u.sectionTitle}>Todavía no hay señales</Text><Text style={u.body}>Cuando Auren publique la primera, la verás aquí.</Text></Glass>}{data.next_page&&<Button secondary disabled={loading} onPress={()=>load(data.next_page!)}>Ver señales anteriores</Button>}<Text style={u.caption}>{guides.copia.risk}</Text></View>;
 return <View style={[u.stack,{gap:26}]}><Cover source={art.senales} title="Las señales, dentro de tu app" text="Sin grupos de Telegram ni mensajes perdidos. Cada señal llega con todo lo que necesitas para decidir." height={310}/>
  {!!error&&<Feedback error={error}/>}
  {loading&&!data?<Skeleton height={52}/>:data?.open?<Glass style={{padding:18,gap:6}}><Text style={u.author}>Incluidas en la membresía de Auren</Text><Text style={u.body}>Cuesta 10 USD al mes e incluye los cursos y el canal de señales.</Text></Glass>:<View style={{gap:10}}><Button disabled={busy||waiting} onPress={onJoin}>{waiting?'Estás en la lista':'Quiero entrar a la lista'}</Button><Text style={[u.caption,{textAlign:'center'}]}>{waiting?'Te avisaremos dentro de Auren cuando abra el canal.':'Estamos construyendo el canal. Todavía no tiene fecha.'}</Text></View>}
  <View style={{gap:14}}><Text style={u.sectionTitle}>Así se ve una señal</Text><SignalCard x={sample}/><View style={{gap:10,paddingHorizontal:4}}>{['Dónde entrar y en qué dirección.','Dónde salir si sale mal. Siempre con límite de pérdida.','Dónde está el objetivo.','Por qué se tomó, para que aprendas y no solo copies.'].map(t=><Point key={t} text={t}/>)}</View></View>
  <View style={{gap:16}}><Text style={u.sectionTitle}>Qué hacer cuando llegue una</Text><Numbered items={how}/></View>
  <View style={{gap:14}}><Text style={u.sectionTitle}>Preguntas frecuentes</Text><Faq items={[['¿Habrá canal de Telegram?','No. Si alguien te vende señales de Auren por Telegram o WhatsApp, no somos nosotros.'],['¿Las señales aseguran ganancias?','No. Habrá señales que pierdan. Por eso todas llevan límite de pérdida.']]}/></View>
  <Text style={u.caption}>{guides.copia.risk}</Text></View>;
}
const s=StyleSheet.create({grid:{flexDirection:'row',flexWrap:'wrap',gap:8},cell:{flexGrow:1,flexBasis:'45%',gap:2,padding:13,borderRadius:14,backgroundColor:'rgba(2,14,42,.5)',borderWidth:1,borderColor:c.line},value:{fontFamily:font.bold,fontSize:18,lineHeight:24,fontVariant:['tabular-nums']}});
