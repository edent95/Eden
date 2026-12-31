// 开头短片共用的声音:鼓、拨弦、铺底、音效都现场合成,没有音频文件。
// renderScore(秒数, 作曲) 先记下所有音符,切成 6 秒一段并行合成,约半秒出整条;画面再跟它同一个时钟播。
export const rnd=(s)=>()=>{s=s*16807%2147483647;return s/2147483647};

export async function renderScore(DUR,compose){const SR=32000,rn=rnd(97),EV=[],SEG=6,TAIL=6;let o,nb,dry,wetB; // 先记下所有音符,再切成 6 秒一段并行合成(一次全放进去要几十秒)
  const nd=new Float32Array(SR*2);for(let i=0;i<nd.length;i++)nd[i]=rn()*2-1;
  const env=(t,v,a,d,wet=0)=>{const g=o.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);g.connect(dry);if(wet)g.connect(wetB);return g};
  const osc=(t,...a)=>{if(t>=0)EV.push([t,osc_,a])},noise=(t,...a)=>{if(t>=0)EV.push([t,noise_,a])};
  const osc_=(t,f,v,a,d,type='sine',f2,wet=0,lp)=>{const x=o.createOscillator();x.type=type;x.frequency.setValueAtTime(f,t);if(f2)x.frequency.exponentialRampToValueAtTime(f2,t+Math.min(d,.14));const g=env(t,v,a,d,wet);if(lp){const q=o.createBiquadFilter();q.type='lowpass';q.frequency.setValueAtTime(lp,t);q.frequency.exponentialRampToValueAtTime(lp*.25,t+d);x.connect(q).connect(g)}else x.connect(g);x.start(t);x.stop(t+a+d+.05)};
  const noise_=(t,v,a,d,type,f,f2,Q_=1,wet=0)=>{const x=o.createBufferSource();x.buffer=nb;x.loop=true;const q=o.createBiquadFilter();q.type=type;q.Q.value=Q_;q.frequency.setValueAtTime(f,t);if(f2)q.frequency.exponentialRampToValueAtTime(f2,t+a+d);x.connect(q).connect(env(t,v,a,d,wet));x.start(t,(t*7.3)%1.5);x.stop(t+a+d+.05)};
  // 乐器
  const doum=(t,v=1)=>{osc(t,120,.75*v,.003,.34,'sine',52);noise(t,.12*v,.002,.05,'lowpass',900)};
  const tak=(t,v=1)=>{noise(t,.3*v,.001,.07,'bandpass',2100,0,1.6,1);osc(t,390,.1*v,.001,.06,'triangle')};
  const shk=(t,v=1)=>noise(t,.07*v,.004,.05,'highpass',6500);
  const lute=(t,f,v=.2)=>{osc(t,f,v,.003,.55,'sawtooth',0,1,2600);osc(t,f*2.003,v*.25,.002,.25,'triangle',0,1)};
  const pad=(t,n,v,a,d)=>n.forEach(f=>{osc(t,f,v,a,d,'triangle',0,1);osc(t,f*1.004,v*.6,a,d,'sine',0,1)});
  const whoosh=(t,v=1)=>noise(Math.max(0,t-.07),.34*v,.13,.24,'bandpass',420,2600,.9,1);
  const fx={thud:t=>{osc(t,95,.8,.002,.4,'sine',40,1);noise(t,.3,.001,.09,'lowpass',700)},stamp:t=>{osc(t,150,.6,.001,.2,'sine',60,1);noise(t,.4,.001,.05,'bandpass',1200)},boom:t=>{osc(t,70,.95,.004,1.3,'sine',34,1);noise(t,.25,.003,.5,'lowpass',400,0,1,1)},
    crack:t=>{noise(t,.7,.001,.08,'highpass',1500,0,1,1);osc(t,180,.5,.001,.25,'square',45,1,900);for(let i=0;i<9;i++)noise(t+.09+i*.075+rn()*.04,.16*(1-i/11),.001,.05,'bandpass',900+rn()*1800,0,4,1)},
    break:t=>{for(let i=0;i<7;i++)osc(t+i*.045,1500+rn()*2600,.1,.001,.16,'triangle',0,1);noise(t,.35,.001,.1,'highpass',2500)},pen:t=>{for(let i=0;i<5;i++){const q=t+[0,.16,.27,.35,.41][i];osc(q,820-i*40,.3/(i+1),.001,.09,'triangle',400,1);noise(q,.2/(i+1),.001,.03,'bandpass',2400)}},coins:t=>{for(let i=0;i<8;i++)osc(t+i*.052,2300+rn()*1500,.09,.001,.16,'triangle',0,1)},off:t=>{osc(t,520,.25,.002,.5,'sine',90,1)}};
  const D={A2:110,Bb2:116.5,C3:130.8,D3:146.8,E3:164.8,F3:174.6,G3:196,A3:220,Bb3:233.1,C4:261.6,D4:293.7,E4:329.6,F4:349.2,G4:392,A4:440};
  const scratch=(a,z,v)=>{for(let k=0,x=a;x<z;k++){const sp=.055+rn()*.03;noise(x,v*(.6+rn()*.6),.008,sp,'bandpass',2600+rn()*1700,0,1.6);x+=sp*1.05}};
  compose({osc,noise,doum,tak,shk,lute,pad,whoosh,fx,scratch,rn,D});
  const N=Math.ceil((DUR+1.5)*SR),mixB=new AudioBuffer({numberOfChannels:2,length:N,sampleRate:SR}),segs=[];
  for(let a=0;a<DUR+1;a+=SEG){const list=EV.filter(e=>e[0]>=a&&e[0]<a+SEG);if(!list.length)continue;o=new OfflineAudioContext(2,(SEG+TAIL)*SR,SR);nb=o.createBuffer(1,nd.length,SR);nb.copyToChannel(nd,0);
    const m=o.createChannelMerger(2);m.connect(o.destination);dry=o.createGain();wetB=o.createGain();dry.connect(m,0,0);wetB.connect(m,0,1);for(const [t,f,v] of list)f(t-a,...v);segs.push(o.startRendering().then(b=>{for(let c=0;c<2;c++){const D=mixB.getChannelData(c),S=b.getChannelData(c),k=Math.round(a*SR);for(let i=0;i<S.length&&k+i<N;i++)D[k+i]+=S[i]}}))}
  await Promise.all(segs);
  const F_=new OfflineAudioContext(1,N,SR),sp=F_.createChannelSplitter(2),comp=F_.createDynamicsCompressor(),vol=F_.createGain(),rev=F_.createConvolver(),rg=F_.createGain(),ir=F_.createBuffer(1,SR*1.6,SR),id=ir.getChannelData(0),x=F_.createBufferSource();
  for(let i=0;i<id.length;i++)id[i]=(rn()*2-1)*Math.pow(1-i/id.length,3.2)*.5;rev.buffer=ir;rg.gain.value=.3;comp.threshold.value=-15;comp.ratio.value=4;comp.attack.value=.004;comp.release.value=.16;vol.gain.value=1.9;const lim=F_.createWaveShaper(),cu=new Float32Array(2049);for(let i=0;i<2049;i++)cu[i]=Math.tanh((i/1024-1)*3)*.94;lim.curve=cu;const pre=F_.createGain();pre.gain.value=1/3;
  x.buffer=mixB;x.connect(sp);sp.connect(comp,0);sp.connect(rev,1);rev.connect(rg).connect(comp);comp.connect(vol).connect(pre).connect(lim).connect(F_.destination);x.start();return F_.startRendering();
}
