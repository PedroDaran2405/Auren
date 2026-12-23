import subprocess,json,wave,numpy as np
V={'v1':["¿Quieres aprender tréidin, pero no sabes por dónde empezar?","En Áuren comienzas desde cero. Primero entiendes qué es el mercado, y cómo funciona.","Después avanzas paso a paso, con clases claras y sesiones en vivo.","Y aprendes lo más importante: cuidar tu capital.","Únete a la comunidad de Áuren. Inscríbete hoy."],
'v2':["¿Cómo funciona Áuren? Es muy sencillo.","Primero, te inscribes y creas tu perfil.","Después, tomas el curso de bienvenida y conoces la plataforma.","Avanzas en tus clases, y ganas logros por estudiar.","Y resuelves tus dudas con la comunidad. Te esperamos dentro."]}
SR=22050;meta={}
def rd(f):
    w=wave.open(f);return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
for k,L in V.items():
    t=.5;mk=[];buf=np.zeros(SR*40)
    for i,x in enumerate(L):
        f=f'gen/{k}{i}.wav';subprocess.run(['pv/bin/piper','-m','mx.onnx','-f',f,'--length-scale','1.0','--noise-scale','0.5'],input=x.encode(),check=True,capture_output=True)
        a=rd(f);n=int(t*SR);buf[n:n+len(a)]+=a;mk.append(round(t-.25,2));t+=len(a)/SR+.38
    D=round(t+1.0,2);N=int(D*SR);buf=buf[:N];buf*=.85/abs(buf).max()
    T=np.arange(N)/SR;m=np.zeros(N);ch=[[110,220,277.18,329.63],[92.5,185,220,277.18],[73.42,146.83,220,293.66],[82.41,164.81,246.94,329.63]];bar=2.4
    for j in range(int(D/bar)+1):
        s=(T>=j*bar)&(T<(j+1)*bar+.6);u=T[s]-j*bar;e=np.minimum(1,u/.5)*np.clip((bar+.6-u)/.8,0,1)
        for q in ch[j%4]: m[s]+=e*(np.sin(2*np.pi*q*u)+.35*np.sin(2*np.pi*q*2.003*u))*.05
        for b in range(8):
            z=(u>=b*bar/8)&(u<b*bar/8+.5);w=u[z]-b*bar/8;q=ch[j%4][1+(b*2)%3]*2;i=np.where(s)[0][z];m[i]+=np.sin(2*np.pi*q*w)*np.exp(-9*w)*.07
        for b in range(4):
            z=(u>=b*bar/4)&(u<b*bar/4+.25);w=u[z]-b*bar/4;i=np.where(s)[0][z];m[i]+=np.sin(2*np.pi*(45*w+55*(1-np.exp(-30*w))/30))*np.exp(-16*w)*.20
    env=np.abs(buf);K=int(.25*SR);env=np.convolve(env,np.ones(K)/K,'same');m*=np.clip(1-env*3.2,.38,1)*.62;m*=np.clip(T/.4,0,1)*np.clip((D-T)/1.0,0,1)
    o=np.clip(buf+m,-1,1);w=wave.open(f'o/{k}.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((o*32000).astype(np.int16).tobytes());w.close();meta[k]={'d':D,'mk':mk}
print(json.dumps(meta));json.dump(meta,open('o/meta.json','w'))
