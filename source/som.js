// Som sintetizado: mar, vento e vozes sem palavras na orla. Nada é gravado.
export const criaSom=()=>{let c=null,mestre,mar,mar2,mur=[],alvo=0;const s={vol:.7};
 const ruido=(seg,cor)=>{const b=c.createBuffer(1,c.sampleRate*seg,c.sampleRate),d=b.getChannelData(0);let a=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;a=a*cor+w*(1-cor);d[i]=a*(1+cor*4)}for(let i=0;i<2000;i++)d[i]=d[i]*i/2000+d[d.length-2000+i]*(1-i/2000);const n=c.createBufferSource();n.buffer=b;n.loop=true;n.loopEnd=seg-2000/c.sampleRate;n.start();return n};
 const filtro=(t,f,q)=>{const n=c.createBiquadFilter();n.type=t;n.frequency.value=f;n.Q.value=q||.7;return n};
 s.liga=()=>{if(c){c.resume();return}c=new(window.AudioContext||window.webkitAudioContext)();mestre=c.createGain();mestre.gain.value=0;mestre.connect(c.destination);
  const onda=(f,q,per,min,amp,cor)=>{const n=ruido(7+per/3,cor),l=filtro('lowpass',f,q),g=c.createGain(),o=c.createOscillator(),og=c.createGain();g.gain.value=min;o.frequency.value=1/per;og.gain.value=amp;o.connect(og).connect(g.gain);o.start();n.connect(l).connect(g).connect(mestre);return g};
  mar=onda(620,.5,6,.16,.11,.86);mar2=onda(3600,.3,6.8,.035,.028,.2);onda(240,.4,17,.10,.05,.95);
  /* murmúrio: fonte grave por dois formantes que deslizam, com sílabas irregulares; nunca forma palavra */
  for(let i=0;i<4;i++){const o=c.createOscillator();o.type='sawtooth';o.frequency.value=98+i*19;const f1=filtro('bandpass',480,5),f2=filtro('bandpass',1150,7),g=c.createGain(),p=c.createPanner();g.gain.value=0;p.panningModel='HRTF';p.refDistance=3;p.rolloffFactor=1.1;const a=filtro('lowpass',1500);o.connect(f1).connect(g);o.connect(f2).connect(g);g.connect(a).connect(p).connect(mestre);o.start();mur.push({o,f1,f2,g,p,t:0,b:98+i*19})}
  s.volume(s.vol)};
 s.volume=v=>{s.vol=v;if(c)mestre.gain.setTargetAtTime(v*.9,c.currentTime,.4)};
 s.gente=(i,x,y,z)=>{if(!c||!mur[i])return;const p=mur[i].p;p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z};
 s.passo=(cam,longe)=>{if(!c)return;const l=c.listener,t=c.currentTime;if(l.positionX){l.positionX.value=cam.pos[0];l.positionY.value=cam.pos[1];l.positionZ.value=cam.pos[2];l.forwardX.value=-Math.sin(cam.yaw);l.forwardY.value=0;l.forwardZ.value=-Math.cos(cam.yaw)}
  for(let i=0;i<mur.length;i++){const m=mur[i];if(t<m.t)continue;const fala=Math.sin(t*.23+i*2.4)>-.1,d=.11+Math.random()*.16;m.t=t+d;m.g.gain.setTargetAtTime(fala&&Math.random()<.78?.05+.06*Math.random():0,t,.035);m.f1.frequency.setTargetAtTime(330+Math.random()*420,t,.05);m.f2.frequency.setTargetAtTime(850+Math.random()*900,t,.05);m.o.frequency.setTargetAtTime(m.b*(.9+Math.random()*.32),t,.07)}};
 s.cala=()=>{if(c)c.suspend()};return s};
