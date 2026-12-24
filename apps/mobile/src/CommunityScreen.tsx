import React,{useCallback,useEffect,useState} from 'react';
import {View} from 'react-native';
import SocialScreen from './SocialScreen';
import SpacesScreen from './SpacesScreen';
import {Segments} from './kit';
type Props=React.ComponentProps<typeof SocialScreen>&{section?:'activity'|'groups'|'forums';onSection:(s:'activity'|'groups'|'forums')=>void;onBackChange:(back:(()=>void)|null)=>void};
export default function CommunityScreen({section='activity',onSection,onBackChange,...props}:Props){
 const {api,user,initialPost}=props;
 useEffect(()=>{if(user.capabilities.groups||user.capabilities.forums)void api.spaces().catch(()=>{});},[api,user.id]);
 const selected=initialPost?'activity':section;
 const [deep,setDeep]=useState(!!initialPost);
 // Inside a post, a group or a topic, the header takes over navigation and the selector steps aside.
 const report=useCallback((back:(()=>void)|null)=>{setDeep(!!back);onBackChange(back);},[onBackChange]);
 const options=[{id:'activity' as const,label:'Actividad'},...(user.capabilities.groups?[{id:'groups' as const,label:'Grupos'}]:[]),...(user.capabilities.forums?[{id:'forums' as const,label:'Foros'}]:[])];
 return <View style={{gap:20}}>{!deep&&options.length>1&&<Segments label="Secciones de la comunidad" items={options} value={selected} onChange={onSection}/>}{selected==='activity'?<SocialScreen {...props} onBackChange={report}/>:<SpacesScreen onBackChange={report} key={selected} api={api} kind={selected} onNavigate={props.onNavigate}/>}</View>;
}
