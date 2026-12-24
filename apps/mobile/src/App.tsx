import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, BackHandler, Image, PanResponder, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans/800ExtraBold';
import { ArrowLeft, Bell, BookOpen, Home, TrendingUp, UserRound, Users } from './icons';
import { AurenApi, type Activity, type BlogCard, type Course, type GamiAchievement, type Identity, type Lesson, type Ruta, type Session } from '@auren/api-client';
import { apiBase, bootstrap, clearSession, renewSession, restoreSession, signIn } from './auth';
import { Button, colors as c, font, u } from './ui';
import { Backdrop, Skeleton, Stage, success, tap } from './glass';
import { openWeb } from './kit';
import { WebInstallHelp } from './WebInstall';
import { AppUpdatesProvider, ReleaseBanner } from './AppUpdates';
import RegistrationScreen from './RegistrationScreen';
import CommunityScreen from './CommunityScreen';
import NotificationsScreen from './NotificationsScreen';
import ProfileEditor from './ProfileEditor';
import BlockedMembers from './BlockedMembers';
import { Brand, CreditBadge, GamificationSheet } from './Gamification';
import HomeScreen from './HomeScreen';
import ProfileScreen from './ProfileScreen';
import { CatalogScreen, CourseScreen, LessonScreen } from './AcademyScreens';
import StepsScreen from './StepsScreen';
import InvestScreen, { GuideScreen } from './InvestScreen';
import SignalsScreen from './SignalsScreen';
import { ArticleScreen, BlogScreen } from './BlogScreens';
import { guides, type GuideId } from './inversiones';
import { pickAvatar } from './photo';

type Tab = 'Inicio'|'Cursos'|'Comunidad'|'Inversiones'|'Perfil';
/** Screens opened on top of a tab. The header arrow, the edge swipe and Android's back button all close the last one. */
type Route={k:'pasos'}|{k:'guia';id:GuideId}|{k:'senales'}|{k:'blog'}|{k:'articulo';card:BlogCard}|{k:'avisos'};
const titles={pasos:'Primeros pasos',senales:'Señales',blog:'Blog',articulo:'Blog',avisos:'Avisos'} as const;
const bull=require('../assets/auren-bull-original.png');
void SplashScreen.preventAutoHideAsync().catch(()=>{});
const tabs=[{name:'Inicio',icon:Home},{name:'Cursos',icon:BookOpen},{name:'Comunidad',icon:Users},{name:'Inversiones',icon:TrendingUp},{name:'Perfil',icon:UserRound}] as const;

export default function App(){return <AppUpdatesProvider><SafeAreaProvider><Main/></SafeAreaProvider></AppUpdatesProvider>;}
function Main() {
 const insets=useSafeAreaInsets(),narrow=useWindowDimensions().width<360;
 const [ready,failed]=useFonts({PlusJakartaSans_400Regular,PlusJakartaSans_600SemiBold,PlusJakartaSans_700Bold,PlusJakartaSans_800ExtraBold});
 useEffect(()=>{if(ready||failed)void SplashScreen.hideAsync().catch(()=>{});},[ready,failed]);
 const [user,setUser]=useState<Identity|null>(null);
 const [courses,setCourses]=useState<Course[]>([]),[coursesPage,setCoursesPage]=useState<number|null>(null);
 const [posts,setPosts]=useState<Activity[]>([]);
 const [communityError,setCommunityError]=useState('');
 const [tab,setTab]=useState<Tab>('Inicio'),[course,setCourse]=useState<Course|null>(null),[lesson,setLesson]=useState<Lesson|null>(null),[post,setPost]=useState<Activity|null>(null);
 const [blockedOpen,setBlockedOpen]=useState(false);
 const [gamificationOpen,setGamificationOpen]=useState(false),[achievement,setAchievement]=useState<GamiAchievement|null>(null);
 const [editProfile,setEditProfile]=useState(false),[courseSearch,setCourseSearch]=useState('');
 const [routes,setRoutes]=useState<Route[]>([]),[ruta,setRuta]=useState<Ruta|null>(null),[articles,setArticles]=useState<BlogCard[]>([]);
 const beneath=useRef<Route[]>([]),feed=useRef(0),direction=useRef(0),offsets=useRef<Record<string,number>>({});
 const route=routes[routes.length-1];
 const [filter,setFilter]=useState<'all'|'started'|'done'>('all');
 const [registrationOpen,setRegistrationOpen]=useState(false);
 const [spaceBack,setSpaceBack]=useState<(()=>void)|null>(null);
 const updateSpaceBack=useCallback((back:(()=>void)|null)=>setSpaceBack(()=>back),[]);
 const [communitySection,setCommunitySection]=useState<'activity'|'groups'|'forums'>('activity');
 const [starting,setStarting]=useState(true);
 const [busy,setBusy]=useState(true),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const apiRef=useRef<AurenApi|null>(null),generation=useRef(0),requestId=useRef(0),identityId=useRef(0),mounted=useRef(true),leaving=useRef(false);
 const scroll=useRef<React.ComponentRef<typeof ScrollView>>(null),b=bootstrap();
 const top=()=>scroll.current?.scrollTo({y:0,animated:false});
 const clear=useCallback(()=>{
  generation.current++;requestId.current++;apiRef.current?.dispose();apiRef.current=null;
  setSpaceBack(null);setRegistrationOpen(false);setCommunitySection('activity');setUser(null);setCourses([]);setPosts([]);setCourse(null);setLesson(null);setPost(null);setCoursesPage(null);setCommunityError('');setTab('Inicio');setFilter('all');setEditProfile(false);setBlockedOpen(false);setGamificationOpen(false);setAchievement(null);setCourseSearch('');setRoutes([]);setRuta(null);setArticles([]);offsets.current={};setBusy(false);setStarting(false);
  void clearSession().catch(()=>setError('No pudimos borrar la sesión del dispositivo. Intenta cerrar sesión de nuevo.'));
 },[]);
 const expire=useCallback(()=>{clear();setNotice('');setError('Tu sesión terminó. Vuelve a entrar para continuar.');},[clear]);
 const connect=useCallback(async(session:Session|null)=>{
  const base=apiBase();if(!base){setBusy(false);setStarting(false);return;}
  apiRef.current?.dispose();const epoch=++generation.current;
  const api=new AurenApi({baseUrl:base,nonce:bootstrap()?.nonce,token:session?.access_token,allowLocal:bootstrap()?.environment==='local',onExpired:expire});
  apiRef.current=api;setBusy(true);setStarting(true);setError('');
  try {
   // Fixed server-side batch avoids booting WordPress for each initial screen.
   const data=await api.startup();
   if(epoch!==generation.current||!mounted.current)return;
   const identity=data.identity;setUser(identity);
   // Warm only the fixed, member-scoped directories after rendering; never block home.
   if(identity.capabilities.groups||identity.capabilities.forums)void api.spaces().catch(()=>{});
   setRuta(data.ruta??null);void renewSession(data.session_expires);
   void api.blog().then(x=>{if(epoch===generation.current&&mounted.current)setArticles(x.items);}).catch(()=>{});
   if(data.catalog){setCourses(data.catalog.items);setCoursesPage(data.catalog.next_page);}else setError('No pudimos consultar tus cursos. Actualiza para intentar de nuevo.');
   if(data.community){setPosts(data.community.items);setCommunityError('');}
   else if(identity.capabilities.community)void api.community().then(feed=>{if(epoch===generation.current&&mounted.current){setPosts(feed.items);setCommunityError('');}}).catch(()=>{if(epoch===generation.current&&mounted.current)setCommunityError('No pudimos consultar la comunidad. Actualiza para intentar de nuevo.');});
   if(identity.capabilities.profile&&!data.profile)void api.profile().catch(()=>{});
   if(identity.capabilities.notifications&&!data.notifications)void api.notifications().catch(()=>{});
  }catch(e){if(epoch===generation.current&&mounted.current)setError(e instanceof Error?e.message:'No pudimos conectar con la academia.');}
  finally{if(epoch===generation.current&&mounted.current){setBusy(false);setStarting(false);}}
 },[expire]);
 useEffect(()=>{
  mounted.current=true;
  void restoreSession().then(session=>{
   if(!mounted.current)return;
   if((Platform.OS!=='web'&&!session)||(Platform.OS==='web'&&!bootstrap()?.nonce)){setBusy(false);setStarting(false);return;}
   void connect(session);
  }).catch(()=>{setBusy(false);setStarting(false);setError('No pudimos recuperar tu sesión. Vuelve a entrar.');});
  return()=>{mounted.current=false;apiRef.current?.dispose();};
 },[connect]);
 const refreshIdentity=useCallback(()=>{const api=apiRef.current,id=++identityId.current;if(api&&!leaving.current)void api.me().then(identity=>{if(id===identityId.current&&api===apiRef.current&&mounted.current)setUser(current=>current?.id===identity.id?identity:current);}).catch(()=>{});},[]);
 useEffect(()=>{
  const check=()=>{if(Platform.OS!=='web'||document.visibilityState!=='hidden')refreshIdentity();};
  const subscription=AppState.addEventListener('change',state=>{if(state==='active')check();});
  const interval=setInterval(check,60000);
  if(Platform.OS==='web'){globalThis.addEventListener('pageshow',check);globalThis.addEventListener('focus',check);document.addEventListener('visibilitychange',check);}
  return()=>{clearInterval(interval);subscription.remove();if(Platform.OS==='web'){globalThis.removeEventListener('pageshow',check);globalThis.removeEventListener('focus',check);document.removeEventListener('visibilitychange',check);}};
 },[refreshIdentity]);
 const inner=!!lesson||!!course||!!post;
 function push(next:Route){requestId.current++;setBusy(false);setError('');setNotice('');direction.current=1;setRoutes(old=>[...old,next]);}
 /** One way back for every screen: lesson → course → what was under it → tab. */
 function back(){
  requestId.current++;setBusy(false);setError('');setNotice('');direction.current=-1;tap();
  if(route)setRoutes(old=>old.slice(0,-1));
  else if(tab==='Comunidad'&&spaceBack)spaceBack();
  else if(lesson)setLesson(null);
  else if(course){setCourse(null);if(beneath.current.length){setRoutes(beneath.current);beneath.current=[];}}
 }
 const canBack=!!route||!!course||(tab==='Comunidad'&&!!spaceBack),backRef=useRef(back),canRef=useRef(canBack);backRef.current=back;canRef.current=canBack;
 useEffect(()=>{if(Platform.OS==='web')return;const subscription=BackHandler.addEventListener('hardwareBackPress',()=>{if(canRef.current){backRef.current();return true;}return false;});return()=>subscription.remove();},[]);
 const edge=useRef(PanResponder.create({onMoveShouldSetPanResponderCapture:(_,m)=>Platform.OS==='ios'&&canRef.current&&m.x0<30&&m.dx>12&&m.dx>Math.abs(m.dy)*2,onPanResponderRelease:(_,m)=>{if(m.dx>64||m.vx>.5)backRef.current();}})).current;
 const screenKey=!user?(registrationOpen?'registro':'entrar'):route?route.k+(route.k==='guia'?route.id:route.k==='articulo'?route.card.id:'')+routes.length:lesson?`clase${lesson.id}`:course?`curso${course.id}`:tab;
 useEffect(()=>{const y=direction.current<0?offsets.current[screenKey]??0:0;const id=setTimeout(()=>scroll.current?.scrollTo({y,animated:false}),0);direction.current=0;return()=>clearTimeout(id);},[screenKey]);
 async function action(run:(api:AurenApi,current:()=>boolean)=>Promise<void>){
  const api=apiRef.current;if(!api)return;const epoch=generation.current,id=++requestId.current;setBusy(true);setError('');setNotice('');
  try{await run(api,()=>mounted.current&&epoch===generation.current&&id===requestId.current&&api===apiRef.current&&!leaving.current);}
  catch(e){if(epoch===generation.current&&id===requestId.current)setError(e instanceof Error?e.message:'No pudimos completar la solicitud.');}
  finally{if(epoch===generation.current&&id===requestId.current)setBusy(false);}
 }
 function openCourse(id:number){void action(async(api,current)=>{const data=await api.course(id);if(current()){beneath.current=routes;direction.current=1;setRoutes([]);setCourse(data);setTab('Cursos');setLesson(null);setPost(null);}});}
 function openLesson(id:number){if(course)void action(async(api,current)=>{const data=await api.lesson(course.id,id);if(current()){direction.current=1;setLesson(data);}});}
 function openPost(id:number){void action(async(api,current)=>{const data=await api.activity(id);if(current())showPost(data);});}
 function showPost(data:Activity){setRoutes([]);setPost(data);setTab('Comunidad');setCourse(null);setLesson(null);top();}
 function changeTab(name:Tab){tap();if(name===tab&&!route&&!inner)scroll.current?.scrollTo({y:0,animated:true});else if(name===tab)top();beneath.current=[];setRoutes([]);requestId.current++;setBusy(false);setTab(name);setCourse(null);setLesson(null);setPost(null);setError('');setNotice('');}
 function refresh(){void action(async(api,current)=>{
  const identityRequest=++identityId.current,identity=await api.me();if(!current())return;void loadRuta();if(identityRequest===identityId.current)setUser(identity);
  if(course){const data=await api.course(course.id),step=lesson?await api.lesson(course.id,lesson.id):null;if(current()){setCourse(data);setLesson(step);setCourses(old=>old.map(x=>x.id===data.id?data:x));}}
  else if(post){const data=await api.activity(post.id);if(current())setPost(data);}
  else if(tab==='Comunidad'){const data=await api.community(1,'all','',true);if(current()){setPosts(data.items);setCommunityError('');}}

  else {const data=await api.courses();if(current()){setCourses(data.items);setCoursesPage(data.next_page);}if(tab==='Inicio'&&identity.capabilities.community){const feed=await api.community(1,'all','',true);if(current()){setPosts(feed.items);setCommunityError('');}}}
 });}
 function loadRuta(){const api=apiRef.current;return api?api.ruta().then(x=>{if(api===apiRef.current&&mounted.current)setRuta(x);}).catch(()=>{}):Promise.resolve();}
 function saveStep(step:'camino'|'cuenta'|'equipo'|'aviso',value:string){void action(async(api,current)=>{const data=await api.saveStep(step,value);if(mounted.current)setRuta(data);if(current()&&value!=='0')success();});}
 function changePhoto(){void action(async(api,current)=>{const image=await pickAvatar();if(!image)return;const {avatar_url}=await api.saveAvatar(image);if(!mounted.current)return;setUser(old=>old?{...old,avatar_url}:old);success();if(current())setNotice('Tu foto quedó guardada.');void loadRuta();});}
 async function login(){setBusy(true);setError('');setNotice('');try{const session=await signIn();if(session)await connect(session);}catch(e){setError(e instanceof Error?e.message:'No pudimos iniciar sesión.');}finally{setBusy(false);}}
 async function leave(){const api=apiRef.current;leaving.current=true;setBusy(true);setError('');try{await api?.logout();setNotice('Sesión cerrada. Nos vemos pronto.');}catch{setNotice('Se borró la sesión de este dispositivo. No pudimos confirmar el cierre en la academia.');}finally{clear();leaving.current=false;top();}}
 function complete(){if(course&&lesson)void action(async(api,current)=>{const data=await api.complete(course.id,lesson.id);if(current()){success();const after=course.lessons?.slice((course.lessons.findIndex(x=>x.id===lesson.id))+1).find(x=>!x.completed),fresh=await api.course(course.id).catch(()=>null),open=after&&(fresh?.lessons?.find(x=>x.id===after.id)?.available??after.available);void loadRuta();if(open){const following=await api.lesson(course.id,after.id);if(!current())return;direction.current=1;setLesson(following);}else setLesson(data.lesson);setCourse({...course,progress:data.progress,lessons:course.lessons?.map(l=>l.id===lesson.id?{...l,completed:true}:l)});setCourses(old=>old.map(x=>x.id===course.id?{...x,progress:data.progress}:x));if(!open)setNotice(data.progress.percent===100?'¡Terminaste el curso!':'Clase terminada.');refreshIdentity();}});}
 function visit(url:string|null|undefined){if(!url)return;try{const target=new URL(url),origin=new URL(b?.site_url??process.env.EXPO_PUBLIC_WORDPRESS_URL??'https://www.aurenfx.com').origin;if(target.origin!==origin)throw new Error();if(Platform.OS==='web')globalThis.location.assign(url);else openWeb(url);}catch{setError('No pudimos abrir este enlace.');}}
 function updateActivity(item:Activity){refreshIdentity();setPosts(old=>old.some(x=>x.id===item.id)?old.map(x=>x.id===item.id?item:x):[item,...old]);setPost(old=>old?.id===item.id?item:old);}
 function deleteActivity(id:number){refreshIdentity();setPosts(old=>old.filter(x=>x.id!==id));setPost(old=>old?.id===id?null:old);}
 function resumeCourse(id:number){void action(async(api,current)=>{const full=await api.course(id);if(!current())return;const next=full.lessons?.find(x=>x.available&&!x.completed)??full.lessons?.find(x=>x.available);const detail=next?await api.lesson(id,next.id):null;if(current()){beneath.current=routes;direction.current=1;setRoutes([]);setTab('Cursos');setCourse(full);setLesson(detail);setPost(null);}});}
 const social=apiRef.current&&user?<CommunityScreen onBackChange={updateSpaceBack} section={communitySection} onSection={section=>{setCommunitySection(section);setPost(null);top();}} key={user.id} api={apiRef.current} user={user} initialPost={post} onChanged={updateActivity} onDeleted={deleteActivity} onNavigate={()=>{feed.current=offsets.current.Comunidad??0;top();}} onBlocked={id=>{setPosts(old=>old.filter(x=>x.author.id!==id));setPost(old=>old?.author.id===id?null:old);}} onBack={()=>{const y=feed.current;setPost(null);setTimeout(()=>scroll.current?.scrollTo({y,animated:false}),0);}}/>:null;
 /** Links inside articles: Auren pages that exist in the app open here; the rest, in the in-app browser. */
 function openLink(url:string){const card=articles.find(x=>x.url===url);if(card){push({k:'articulo',card});return;}openWeb(url);}
 const inProgress=courses.find(x=>x.progress.completed>0&&x.progress.percent<100)??courses.find(x=>x.progress.percent<100)??courses[0];
 const visibleCourses=courses.filter(x=>(x.title+' '+x.summary).toLocaleLowerCase('es').includes(courseSearch.toLocaleLowerCase('es'))).filter(x=>filter==='all'||(filter==='done'?x.progress.percent===100:x.progress.completed>0&&x.progress.percent<100));
 const unread=user?.unread_notifications??0;
 function showLevel(){setAchievement(null);setGamificationOpen(true);refreshIdentity();}
 function showAchievement(item:GamiAchievement){setAchievement(item);setGamificationOpen(true);}
 function moreCourses(){if(coursesPage)void action(async(api,current)=>{const data=await api.courses(coursesPage);if(current()){setCourses(old=>[...old,...data.items.filter(item=>!old.some(x=>x.id===item.id))]);setCoursesPage(data.next_page);}});}
 const api=apiRef.current,headerTitle=route?(route.k==='guia'?guides[route.id].short:titles[route.k]):lesson?course?.title:course?'Mis cursos':'Comunidad',bottom=Math.max(insets.bottom,12);
 const screen=!user||!api?null
  :route?.k==='pasos'?ruta&&<StepsScreen ruta={ruta} busy={busy} onSave={saveStep} onCourse={()=>resumeCourse(ruta.course_id)} onGuide={id=>push({k:'guia',id})} onCommunity={()=>{setCommunitySection('activity');changeTab('Comunidad');}} onPhoto={changePhoto} onCourses={()=>changeTab('Cursos')}/>
  :route?.k==='guia'?<GuideScreen id={route.id} ruta={ruta} api={api} busy={busy} onDone={()=>saveStep(route.id==='operar'?'equipo':'cuenta','1')}/>
  :route?.k==='senales'?<SignalsScreen api={api} ruta={ruta} busy={busy} onJoin={()=>saveStep('aviso','senales')}/>
  :route?.k==='blog'?<BlogScreen api={api} onArticle={card=>push({k:'articulo',card})}/>
  :route?.k==='articulo'?<ArticleScreen api={api} card={route.card} onLink={openLink}/>
  :route?.k==='avisos'?<NotificationsScreen key={user.id} api={api} onCount={n=>setUser(old=>old?{...old,unread_notifications:n}:old)} onActivity={showPost}/>
  :lesson&&course?<LessonScreen course={course} lesson={lesson} busy={busy} onLesson={openLesson} onComplete={complete} onVisit={()=>visit(lesson.url)}/>
  :course?<CourseScreen course={course} busy={busy} onLesson={openLesson} onResume={()=>resumeCourse(course.id)}/>
  :post||tab==='Comunidad'?social
  :tab==='Perfil'?<ProfileScreen user={user} courses={courses} more={!!coursesPage} busy={busy} onPhoto={changePhoto} onEdit={()=>setEditProfile(true)} onBlocked={()=>setBlockedOpen(true)} onLeave={()=>void leave()} onLevel={showLevel} onAchievement={showAchievement} onError={setError} onCourses={()=>changeTab('Cursos')} onBlog={()=>push({k:'blog'})} onSteps={()=>push({k:'pasos'})}/>
  :tab==='Cursos'?<CatalogScreen courses={visibleCourses} locked={ruta?.locked??[]} search={courseSearch} filter={filter} busy={busy} error={error} more={!!coursesPage} onSearch={setCourseSearch} onFilter={setFilter} onCourse={openCourse} onResume={resumeCourse} onMore={moreCourses}/>
  :tab==='Inversiones'?<InvestScreen ruta={ruta} onGuide={id=>push({k:'guia',id})} onSignals={()=>push({k:'senales'})}/>
  :<HomeScreen user={user} ruta={ruta} course={inProgress} posts={posts} articles={articles} communityError={communityError} busy={busy} onCourses={()=>changeTab('Cursos')} onCommunity={()=>{setCommunitySection('activity');changeTab('Comunidad');}} onSteps={()=>push({k:'pasos'})} onGuide={id=>push({k:'guia',id})} onInvest={()=>changeTab('Inversiones')} onSignals={()=>push({k:'senales'})} onBlog={()=>push({k:'blog'})} onArticle={card=>push({k:'articulo',card})} onCourse={openCourse} onResume={resumeCourse} onPost={openPost} onLevel={showLevel} onProfile={()=>changeTab('Perfil')}/>;
 const pull=user&&tab!=='Comunidad'&&route?.k!=='avisos'&&route?.k!=='senales'&&route?.k!=='blog';
 return <View style={s.root} {...edge.panHandlers}><StatusBar style="light"/><Backdrop/><View style={[s.shell,{paddingTop:insets.top}]}>
  {user&&!starting&&<View style={s.header}>{canBack?<Pressable accessibilityRole="button" accessibilityLabel="Volver" onPress={back} hitSlop={8} style={[u.row,{gap:9,minHeight:44,flex:1}]}><ArrowLeft size={24} color="#fff"/><Text numberOfLines={1} style={[u.author,{fontSize:17,flex:1}]}>{headerTitle}</Text></Pressable>:<Pressable accessibilityRole="button" accessibilityLabel="Ir al inicio" onPress={()=>changeTab('Inicio')} style={{minHeight:44,justifyContent:'center'}}><Brand url={user.branding?.logo_url}/></Pressable>}
   <View style={[u.row,{gap:8}]}>{busy&&<ActivityIndicator color={c.mint} accessibilityLabel="Actualizando datos"/>}{!canBack&&<CreditBadge data={user.gamification} onPress={showLevel}/>}{route?.k!=='avisos'&&<Pressable accessibilityRole="button" accessibilityLabel={unread?`Avisos, ${unread} sin leer`:'Avisos'} onPress={()=>{tap();push({k:'avisos'});}} style={s.bell}><Bell size={21} color="#fff"/>{unread>0&&<View style={s.count}><Text style={s.countText}>{unread>99?'99+':unread}</Text></View>}</Pressable>}</View></View>}
  <ReleaseBanner busy={busy}/>
  {(b?.environment==='local'||user?.environment==='local')&&<Text style={s.testBanner}>PRUEBAS LOCALES · CONTENIDO DE INTEGRACIÓN</Text>}
  <ScrollView ref={scroll} style={{flex:1}} contentContainerStyle={[s.content,{paddingBottom:user?bottom+104:bottom+20}]} scrollEventThrottle={64} onScroll={e=>{offsets.current[screenKey]=e.nativeEvent.contentOffset.y;}} automaticallyAdjustKeyboardInsets keyboardDismissMode="interactive" showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" refreshControl={pull?<RefreshControl refreshing={false} onRefresh={refresh} tintColor={c.mint} enabled={!busy}/>:undefined}>
   {!!error&&<View accessibilityRole="alert" style={s.error}><Text style={s.errorText}>{error}</Text>{user&&<Pressable accessibilityRole="button" onPress={refresh}><Text style={u.link}>Volver a intentar</Text></Pressable>}</View>}
   {!!notice&&<Text accessibilityLiveRegion="polite" style={s.notice}>{notice}</Text>}
   {starting?(ready||failed?<View accessibilityRole="progressbar" accessibilityLabel="Cargando tu academia" style={{gap:22,paddingTop:14}}><View style={[u.row,{gap:15}]}><Skeleton height={68} style={{width:68,borderRadius:34}}/><Skeleton height={34} style={{flex:1,borderRadius:12}}/></View><Skeleton height={136}/><Skeleton height={300}/><Skeleton height={122}/></View>:null)
   :!user&&registrationOpen?<RegistrationScreen onBack={()=>setRegistrationOpen(false)} onLogin={()=>{setRegistrationOpen(false);void login();}}/>
   :!user?<Welcome busy={busy} onLogin={()=>void login()} onRegister={()=>{setNotice('');setRegistrationOpen(true);}}/>
   :<Stage key={screenKey} from={direction.current}>{screen}</Stage>}
  </ScrollView>
  <LinearGradient pointerEvents="none" colors={['rgba(0,9,28,0)','rgba(0,9,28,.92)']} style={{position:'absolute',left:0,right:0,bottom:0,height:user?bottom+92:0}}/>
  {blockedOpen&&api&&user&&<BlockedMembers key={user.id} api={api} onClose={()=>setBlockedOpen(false)}/>}
  {editProfile&&api&&user&&<ProfileEditor key={user.id} api={api} onClose={()=>setEditProfile(false)} onSaved={identity=>{setUser(identity);setEditProfile(false);setNotice('Tu perfil quedó guardado.');}}/>}
  {gamificationOpen&&user&&<GamificationSheet user={user} achievement={achievement?user.gamification?.achievements.find(a=>a.id===achievement.id)??achievement:null} onClose={()=>{setGamificationOpen(false);setAchievement(null);}}/>}
  {user&&!starting&&<BlurView intensity={48} tint="dark" style={[s.tabs,{bottom}]}>{tabs.map(({name,icon:Icon})=>{const on=tab===name;return <Pressable key={name} accessibilityRole="tab" accessibilityLabel={name} accessibilityState={{selected:on}} aria-selected={on} onPress={()=>changeTab(name)} style={s.tab}>{on&&<View style={s.tabActive}/>}<Icon size={22} strokeWidth={on?2.3:1.8} color={on?'#fff':c.muted} accessible={false}/><Text numberOfLines={1} maxFontSizeMultiplier={1.15} style={[s.tabLabel,narrow&&{fontSize:9,letterSpacing:-.3},on&&{color:'#fff'}]}>{name}</Text></Pressable>;})}</BlurView>}
 </View></View>;
}
function Welcome({busy,onLogin,onRegister}:{busy:boolean;onLogin:()=>void;onRegister:()=>void}) {
 return <View style={s.welcome}><View style={{alignItems:'center',justifyContent:'center',flexGrow:1,minHeight:290}}><Image source={bull} resizeMode="contain" style={{width:250,height:250}} accessible={false}/></View><View style={{gap:12}}><Brand large/><Text accessibilityRole="header" style={s.hero}>Aprende a invertir, paso a paso.</Text><Text style={u.body}>Clases cortas, una comunidad que responde y tu avance siempre contigo.</Text></View><View style={{gap:12}}><Button disabled={busy} onPress={onRegister}>Crear mi cuenta gratis</Button><Button secondary disabled={busy} onPress={onLogin}>Ya tengo cuenta</Button>{Platform.OS==='web'&&<WebInstallHelp/>}</View></View>;
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:c.bg,overflow:'hidden'},shell:{flex:1,width:'100%',maxWidth:620,alignSelf:'center'},header:{paddingHorizontal:20,paddingVertical:7,minHeight:58,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12,zIndex:10},bell:{width:44,height:44,borderRadius:22,alignItems:'center',justifyContent:'center',backgroundColor:'rgba(140,190,255,.14)',borderWidth:1,borderColor:c.line},count:{position:'absolute',top:-4,right:-4,minWidth:20,height:20,paddingHorizontal:5,borderRadius:10,alignItems:'center',justifyContent:'center',backgroundColor:c.primary,borderWidth:2,borderColor:'#0a2c70'},countText:{fontFamily:font.bold,fontSize:10,lineHeight:13,color:'#fff'},content:{paddingHorizontal:20,paddingTop:12,flexGrow:1},
 welcome:{flexGrow:1,gap:28,maxWidth:470,width:'100%',alignSelf:'center'},hero:{fontFamily:font.heavy,fontSize:38,lineHeight:43,color:c.text,letterSpacing:-1.5},
 error:{padding:16,gap:8,backgroundColor:'rgba(255,90,130,.14)',borderWidth:1,borderColor:'rgba(255,130,160,.35)',borderRadius:18,marginBottom:18},errorText:{fontFamily:font.regular,color:'#ffd3de',fontSize:15,lineHeight:22},notice:{fontFamily:font.medium,color:c.up,fontSize:15,lineHeight:22,marginBottom:16},testBanner:{fontFamily:font.medium,fontSize:9,textAlign:'center',padding:8,color:'#ffdfa9',backgroundColor:'#32291d'},
 tabs:{position:'absolute',left:14,right:14,flexDirection:'row',padding:6,borderRadius:30,overflow:'hidden',borderWidth:1,borderColor:'rgba(150,205,255,.26)',backgroundColor:Platform.OS==='android'?'rgba(5,20,56,.97)':'rgba(6,26,72,.62)'},tab:{flex:1,minHeight:54,alignItems:'center',justifyContent:'center',gap:4},tabActive:{position:'absolute',top:0,right:0,bottom:0,left:0,borderRadius:24,backgroundColor:'rgba(70,140,255,.34)'},tabLabel:{fontFamily:font.medium,fontSize:10.5,color:c.muted},
});
