import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import type { Article, AurenApi, Block, Blog, BlogCard, Run } from '@auren/api-client';
import { Glass, Press, Skeleton, colors as c } from './glass';
import { Button, font, u } from './ui';
import { Chips } from './kit';
import { Feedback } from './Forms';

const message=(e:unknown)=>e instanceof Error?e.message:'No pudimos abrir el blog.';
const meta=(x:BlogCard)=>[x.category?.name,`${x.minutes} min`].filter(Boolean).join(' · ');
export function BlogTile({x,onPress,wide=false}:{x:BlogCard;onPress:()=>void;wide?:boolean}) {
 return <Press accessibilityLabel={x.title} onPress={onPress} style={wide?undefined:{width:252}}><Glass style={wide?undefined:{height:252}}><Image source={x.image_url} contentFit="cover" transition={200} accessible={false} style={{width:'100%',aspectRatio:wide?1.77:1.9,backgroundColor:c.raised}}/><View style={{padding:15,gap:6}}><Text numberOfLines={wide?3:2} style={[u.author,wide&&{fontSize:18,lineHeight:24}]}>{x.title}</Text>{wide&&<Text numberOfLines={2} style={u.body}>{x.summary}</Text>}<Text numberOfLines={1} style={u.caption}>{meta(x)}</Text></View></Glass></Press>;
}
export function BlogScreen({api,onArticle}:{api:AurenApi;onArticle:(x:BlogCard)=>void}) {
 const [cat,setCat]=useState(''),[data,setData]=useState<Blog|null>(api.peek<Blog>('/blog?page=1')??null),[loading,setLoading]=useState(true),[error,setError]=useState(''),seq=useRef(0);
 function load(page=1){const id=++seq.current;setLoading(true);setError('');api.blog(page,cat).then(x=>{if(id===seq.current)setData(old=>page===1||!old?x:{...x,items:[...old.items,...x.items]});}).catch(e=>{if(id===seq.current)setError(message(e));}).finally(()=>{if(id===seq.current)setLoading(false);});}
 useEffect(()=>{load();return()=>{seq.current++;};},[api,cat]);
 return <View style={u.stack}><View style={{gap:6}}><Text accessibilityRole="header" style={u.title}>Blog</Text><Text style={u.body}>Dinero y mercados, explicados sin palabras raras.</Text></View>{!!data?.categories.length&&<Chips items={[{id:'',label:'Todos'},...data.categories.map(x=>({id:x.slug,label:x.name}))]} value={cat} onChange={v=>{setCat(v);setData(old=>old?{...old,items:[]}:old);}}/>}<Feedback error={error}/>{data?.items.map(x=><BlogTile key={x.id} wide x={x} onPress={()=>onArticle(x)}/>)}{loading&&!data?.items.length&&<><Skeleton height={300}/><Skeleton height={300}/></>}{data?.next_page&&<Button secondary disabled={loading} onPress={()=>load(data.next_page!)}>Ver más artículos</Button>}</View>;
}
export function ArticleScreen({api,card,onLink}:{api:AurenApi;card:BlogCard;onLink:(url:string)=>void}) {
 const [data,setData]=useState<Article|null>(null),[error,setError]=useState('');
 const load=()=>{setError('');return api.article(card.id);};
 useEffect(()=>{let on=true;load().then(x=>{if(on)setData(x);}).catch(e=>{if(on)setError(message(e));});return()=>{on=false;};},[api,card.id]);
 const x=data??card;
 return <View style={u.stack}><Image source={x.image_url} contentFit="cover" transition={200} accessible={false} style={{width:'100%',aspectRatio:1.77,borderRadius:22,backgroundColor:c.raised}}/><View style={{gap:10}}><Text style={[u.caption,{color:c.mint}]}>{meta(x)}</Text><Text accessibilityRole="header" style={[u.title,{fontSize:27,lineHeight:34}]}>{x.title}</Text></View>{!!error&&<><Feedback error={error}/><Button secondary onPress={()=>{load().then(setData).catch(e=>setError(message(e)));}}>Volver a intentar</Button></>}{data?<Blocks blocks={data.blocks} onLink={onLink}/>:!error&&<><Skeleton height={90}/><Skeleton height={140}/><Skeleton height={90}/></>}</View>;
}
function Blocks({blocks,onLink}:{blocks:Block[];onLink:(url:string)=>void}) {
 const runs=(list:Run[])=>list.map((r,i)=><Text key={i} accessibilityRole={r.u?'link':undefined} onPress={r.u?()=>onLink(r.u!):undefined} style={[r.b&&{fontFamily:font.bold,color:c.text},!!r.u&&{color:c.mint,fontFamily:font.medium}]}>{r.t}</Text>);
 return <View style={{gap:16}}>{blocks.map((b,i)=>{
  if(b.type==='h2')return <Text key={i} accessibilityRole="header" style={[u.sectionTitle,{fontSize:22,lineHeight:29,marginTop:12}]}>{runs(b.runs)}</Text>;
  if(b.type==='h3')return <Text key={i} accessibilityRole="header" style={[u.author,{fontSize:17,lineHeight:24,marginTop:4}]}>{runs(b.runs)}</Text>;
  if(b.type==='p')return <Text key={i} selectable style={s.p}>{runs(b.runs)}</Text>;
  if(b.type==='note')return <Text key={i} style={u.caption}>{runs(b.runs)}</Text>;
  if(b.type==='ul'||b.type==='ol')return <View key={i} style={{gap:10}}>{b.items.map((it,j)=><View key={j} style={{flexDirection:'row',gap:12}}>{b.type==='ol'?<Text style={[s.p,{color:c.mint,fontFamily:font.bold,minWidth:18}]}>{j+1}.</Text>:<View style={s.bullet}/>}<Text selectable style={[s.p,{flex:1}]}>{runs(it)}</Text></View>)}</View>;
  if(b.type==='img')return <Image key={i} source={b.url} contentFit="cover" transition={200} accessibilityLabel={b.alt} style={{width:'100%',aspectRatio:b.ratio||1.6,borderRadius:16,backgroundColor:c.raised}}/>;
  if(b.type==='box')return <Glass key={i} strong style={{padding:18}}><Blocks blocks={b.blocks} onLink={onLink}/></Glass>;
  if(b.type==='table')return <ScrollView key={i} horizontal showsHorizontalScrollIndicator={false} style={s.table}><View>{b.rows.map((row,j)=><View key={j} style={[{flexDirection:'row'},j>0&&{borderTopWidth:1,borderTopColor:c.line},b.head&&j===0&&{backgroundColor:'rgba(70,140,255,.18)'}]}>{row.map((cell,n)=><Text key={n} style={[s.cell,(n===0||b.head&&j===0)&&{color:c.text,fontFamily:font.medium}]}>{cell}</Text>)}</View>)}</View></ScrollView>;
  return null;
 })}</View>;
}
const s=StyleSheet.create({p:{fontFamily:font.regular,fontSize:16.5,lineHeight:27,color:'#c9d8f0'},bullet:{width:7,height:7,borderRadius:4,backgroundColor:c.mint,marginTop:10,marginHorizontal:4},table:{borderWidth:1,borderColor:c.line,borderRadius:16,backgroundColor:'rgba(6,24,64,.55)'},cell:{width:148,padding:13,fontFamily:font.regular,fontSize:14,lineHeight:20,color:c.muted}});
