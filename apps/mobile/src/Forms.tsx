import React from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, X } from './icons';
import { colors as c,font,u } from './ui';
import { Backdrop } from './glass';
export function SearchBox({value,onChange,placeholder='Buscar',label='Buscar'}:{value:string;onChange:(s:string)=>void;placeholder?:string;label?:string}){
 return <View style={f.search}><Search color={c.muted} size={18} accessible={false}/><TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={c.muted} accessibilityLabel={label} maxLength={80} style={[f.input,{flex:1,padding:0,borderWidth:0,minHeight:25,backgroundColor:'transparent'}]} autoCapitalize="none" returnKeyType="search"/>{!!value&&<Pressable accessibilityRole="button" accessibilityLabel="Borrar búsqueda" onPress={()=>onChange('')} hitSlop={10}><X size={17} color={c.muted}/></Pressable>}</View>;
}
export function Sheet({title,onClose,busy=false,children}:{title:string;onClose:()=>void;busy?:boolean;children:React.ReactNode}){
 return <Modal visible animationType="slide" onRequestClose={()=>{if(!busy)onClose();}}><SafeAreaView style={{flex:1,backgroundColor:c.bg}}><Backdrop/><KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={{flex:1}}><View style={[u.between,{padding:22,paddingVertical:16}]}><Text accessibilityRole="header" style={u.sectionTitle}>{title}</Text><Pressable accessibilityRole="button" accessibilityLabel="Cerrar ventana" disabled={busy} onPress={onClose} hitSlop={6} style={{width:44,height:44,borderRadius:22,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(140,190,255,.14)'}}><X size={20} color="#fff"/></Pressable></View><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:22,gap:20,width:'100%',maxWidth:620,alignSelf:'center'}}>{children}</ScrollView></KeyboardAvoidingView></SafeAreaView></Modal>;
}
export function Feedback({error,notice,busy,loading}:{error?:string;notice?:string;busy?:boolean;loading?:boolean}){return <>{!!error&&<Text accessibilityRole="alert" style={f.error}>{error}</Text>}{!!notice&&<Text accessibilityLiveRegion="polite" style={f.notice}>{notice}</Text>}{(busy||loading)&&<View style={{alignItems:'center',gap:10,paddingVertical:12}}><ActivityIndicator color={c.mint} accessibilityLabel={busy?'Guardando cambios':'Cargando contenido'}/>{loading&&!busy&&<Text style={u.caption}>Cargando contenido…</Text>}</View>}</>;}
export const f=StyleSheet.create({
 input:{minHeight:52,borderWidth:1,borderColor:c.line,borderRadius:16,backgroundColor:'rgba(2,14,42,.5)',padding:15,color:c.text,fontFamily:font.regular,fontSize:16,lineHeight:23},
 search:{flexDirection:'row',alignItems:'center',gap:10,borderWidth:1,borderColor:c.line,borderRadius:16,paddingHorizontal:15,minHeight:50,backgroundColor:'rgba(2,14,42,.5)'},
 textArea:{minHeight:170,textAlignVertical:'top'},error:{padding:15,borderRadius:16,backgroundColor:'rgba(255,90,130,.14)',fontFamily:font.regular,fontSize:15,color:'#ffd3de',lineHeight:22,overflow:'hidden'},notice:{fontFamily:font.medium,fontSize:15,color:c.up,lineHeight:22},
 chips:{flexDirection:'row',gap:8,flexWrap:'wrap'},chip:{paddingHorizontal:16,minHeight:44,justifyContent:'center',borderWidth:1,borderColor:c.line,borderRadius:22,backgroundColor:c.surface},selected:{backgroundColor:c.primary,borderColor:'#4a97ff'},chipText:{fontFamily:font.medium,fontSize:14,color:c.muted},selectedText:{color:'#fff'},panel:{padding:18,gap:14,borderRadius:22,borderWidth:1,borderColor:c.line,backgroundColor:'rgba(18,50,112,.42)'},empty:{padding:26,gap:10,alignItems:'center'},
});
