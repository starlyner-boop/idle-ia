// PROTOTYPE - NOT FOR PRODUCTION
// Sons et musiques fabriqués par le navigateur (Web Audio) : les quatre thèmes et les bruitages d'Idle IA, repris note pour note.
// Le petit hasard des craquements de glace n'a aucun effet sur la partie.
(function(){
'use strict';
let AC=null,OUT=null,musicOn=true,soundOn=true,want='E';
function tone(f,t0,d,type='sine',v=.08){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;o.connect(g);g.connect(OUT);
 const t=AC.currentTime+t0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d+.02)}
// ---- theme song "Conquête": D minor, 140 BPM, 16 bars + 8-bar break — robotic arp, heroic lead with echo, pad, pulsing bass, reverb snare + rolls
const BPM=140,BEAT=60/BPM,LOOPB=64,
 CH=[['D4','F4','A4'],['A#3','D4','F4'],['G3','A#3','D4'],['A3','C#4','E4'],['D4','F4','A4'],['A#3','D4','F4'],['F3','A3','C4'],['A3','C#4','E4']],
 MEL='D5 2 A4 1 D5 1 F5 2 E5 1 D5 1 F5 3 D5 1 A#4 4 G5 2 F5 1 D5 1 G5 2 A5 1 A#5 1 A5 6 E5 2 D6 3 A5 1 F5 2 D5 2 F5 2 A#5 2 D6 2 C6 1 A#5 1 A5 3 C6 1 F5 4 E5 2 A5 2 C#6 4'.split(' ');
let musG=null,musT=null,musNodes=[],noiseB=null,busV=null,busE=null;
const hz=n=>{const k={C:-9,D:-7,E:-5,F:-4,G:-2,A:0,B:2}[n[0]]+(n[1]==='#'?1:0);return 440*2**((k+12*(+n.slice(n[1]==='#'?2:1)-4))/12)};
function nz(){if(!noiseB){noiseB=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate);const c=noiseB.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}return noiseB}
function mBus(bt=BEAT){const out=musG;
 // reverb: synthetic 2.4 s impulse
 const len=AC.sampleRate*2.4,ir=AC.createBuffer(2,len,AC.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len)**3}
 const cv=AC.createConvolver();cv.buffer=ir;const rg=AC.createGain();rg.gain.value=.55;cv.connect(rg);rg.connect(out);busV=cv;
 // echo: dotted eighth, feedback
 const dl=AC.createDelay(2),fb=AC.createGain(),eg=AC.createGain(),lp=AC.createBiquadFilter();dl.delayTime.value=bt*.75;fb.gain.value=.38;eg.gain.value=.45;lp.type='lowpass';lp.frequency.value=2200;
 dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(eg);eg.connect(out);eg.connect(cv);busE=dl}
function mOsc(type,f,t,d,v,{cut=0,att=.005,rel=.08,echo=0,verb=0,det=0}={}){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;o.detune.value=det;let src=o;
 if(cut){const l=AC.createBiquadFilter();l.type='lowpass';l.frequency.value=cut;o.connect(l);src=l}src.connect(g);g.connect(musG);if(echo){const s=AC.createGain();s.gain.value=echo;g.connect(s);s.connect(busE)}if(verb){const s=AC.createGain();s.gain.value=verb;g.connect(s);s.connect(busV)}
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.setValueAtTime(v,Math.max(t+att,t+d-rel));g.gain.linearRampToValueAtTime(0,t+d);o.start(t);o.stop(t+d+.02);musNodes.push(o)}
function mKick(t,v=.7){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(38,t+.18);
 o.connect(g);g.connect(musG);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.start(t);o.stop(t+.32);musNodes.push(o)}
function mSnare(t,v=.4,big=1){const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=nz();f.type='bandpass';f.frequency.value=1900;f.Q.value=.7;n.connect(f);f.connect(g);g.connect(musG);
 const sv=AC.createGain();sv.gain.value=.9*big;g.connect(sv);sv.connect(busV);const se=AC.createGain();se.gain.value=.5*big;g.connect(se);se.connect(busE);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);n.start(t);n.stop(t+.25);musNodes.push(n);
 const o=AC.createOscillator(),og=AC.createGain();o.type='triangle';o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(140,t+.08);o.connect(og);og.connect(musG);og.gain.setValueAtTime(v*.8,t);og.gain.exponentialRampToValueAtTime(.001,t+.1);o.start(t);o.stop(t+.12);musNodes.push(o)}
function mHat(t,v){const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=nz();f.type='highpass';f.frequency.value=8000;n.connect(f);f.connect(g);g.connect(musG);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.04);n.start(t);n.stop(t+.05);musNodes.push(n)}
function mCrash(t){const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=nz();n.loop=true;f.type='highpass';f.frequency.value=5000;n.connect(f);f.connect(g);g.connect(musG);
 const sv=AC.createGain();sv.gain.value=.6;g.connect(sv);sv.connect(busV);g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+1.8);n.start(t);n.stop(t+1.9);musNodes.push(n)}
function mRiser(t,d){const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=nz();n.loop=true;f.type='bandpass';f.Q.value=2;n.connect(f);f.connect(g);g.connect(musG);
 f.frequency.setValueAtTime(300,t);f.frequency.exponentialRampToValueAtTime(9000,t+d);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.14,t+d*.97);g.gain.linearRampToValueAtTime(0,t+d);n.start(t);n.stop(t+d);musNodes.push(n)}
function musLoop(t0){musNodes=[];const S16=BEAT/4;
 CH.forEach((c,ci)=>{const tc=t0+ci*8*BEAT,tones=[hz(c[0]),hz(c[1]),hz(c[2]),hz(c[0])*2],pat=[0,1,2,3,2,1,2,3];
  // pad (two detuned saws), pulsing bass, robotic arp
  c.forEach(n=>{mOsc('sawtooth',hz(n),tc,8*BEAT,.025,{cut:900,att:1.2,rel:1.2,det:-7,verb:.5});mOsc('sawtooth',hz(n),tc,8*BEAT,.025,{cut:900,att:1.2,rel:1.2,det:7})});
  for(let e=0;e<16;e++)mOsc('square',hz(c[0])/2*(e%2?2:1),tc+e*BEAT/2,BEAT/2*.9,.11,{cut:700,rel:.05});
  for(let k=0;k<32;k++)mOsc('square',tones[pat[k%8]]*(ci>=4?2:1),tc+k*S16,S16*.8,ci>=4?.035:.045,{cut:2600,rel:.02,echo:.25})});
 // heroic lead from bar 1, echoed and reverbed
 let t=t0;for(let i=0;i<MEL.length;i+=2){const d=+MEL[i+1]*BEAT;mOsc('square',hz(MEL[i]),t,d,.075,{cut:3200,att:.01,rel:.12,echo:.55,verb:.35});mOsc('triangle',hz(MEL[i])/2,t,d,.06,{rel:.12});t+=d}
 // drums: kick 1 & 3, big snare 2 & 4, offbeat hats, marching roll at the end of each 8 bars
 for(let b=0;b<LOOPB;b++){const tb=t0+b*BEAT,inBar=b%4,end=b%32>=30;
  if(!end){if(inBar===0||inBar===2)mKick(tb);if(inBar===1||inBar===3)mSnare(tb);mHat(tb+BEAT/2,.05)}
  else for(let r=0;r<4;r++)mSnare(tb+r*S16,.12+.2*((b%32-30)*4+r)/8,.4)}
 mCrash(t0);
 // break: 8 bars, no drums — pad, held bass, arp whose filter opens, then a noise riser to relaunch
 const tB=t0+LOOPB*BEAT;
 for(let ci=0;ci<4;ci++){const c=CH[ci],tc=tB+ci*8*BEAT,tones=[hz(c[0]),hz(c[1]),hz(c[2]),hz(c[0])*2],pat=[0,1,2,3,2,1,2,3];
  c.forEach(n=>{mOsc('sawtooth',hz(n),tc,8*BEAT,.03,{cut:1100,att:.8,rel:1,det:-7,verb:.6});mOsc('sawtooth',hz(n),tc,8*BEAT,.03,{cut:1100,att:.8,rel:1,det:7})});
  mOsc('triangle',hz(c[0])/2,tc,8*BEAT,.22,{att:.05,rel:.6});
  for(let k=0;k<32;k++){const q=(ci*32+k)/128;mOsc('square',tones[pat[k%8]]*2,tc+k*S16,S16*.8,.03+.02*q,{cut:500+3000*q*q,rel:.02,echo:.35})}}
 mRiser(tB+28*BEAT,4*BEAT);
 const len=(LOOPB+32)*BEAT;musT=setTimeout(()=>musLoop(t0+len),(t0+len-AC.currentTime-.8)*1000)}
// ---- Mars theme "Exploration": A minor / phrygian colours, 100 BPM half-time — slow pad, heartbeat bass, sonar arp & pings, echoing lead, tom fills, wind
const BM=60/100,
 CHM=[['A3','C4','E4'],['F3','A3','C4'],['G3','A#3','D4'],['A3','C#4','E4'],['D4','F4','A4'],['A#3','D4','F4'],['G3','B3','D4'],['A3','C#4','E4']],
 MELM='E5 3 D5 1 C5 2 E5 2 F5 4 E5 2 C5 2 D5 3 A#4 1 G4 2 A#4 2 C#5 6 E5 2 A5 3 G5 1 F5 2 D5 2 F5 3 D5 1 A#4 2 D5 2 D5 2 G5 2 B5 2 A5 1 G5 1 A5 6 E5 2'.split(' ');
function mTom(t,f,v=.3){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.5,t+.25);o.connect(g);g.connect(musG);const sv=AC.createGain();sv.gain.value=.5;g.connect(sv);sv.connect(busV);
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.start(t);o.stop(t+.37);musNodes.push(o)}
function mWind(t,d){const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=nz();n.loop=true;f.type='bandpass';f.Q.value=4;n.connect(f);f.connect(g);g.connect(musG);
 f.frequency.setValueAtTime(400,t);f.frequency.linearRampToValueAtTime(1400,t+d/2);f.frequency.linearRampToValueAtTime(300,t+d);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.05,t+d/2);g.gain.linearRampToValueAtTime(.001,t+d);n.start(t);n.stop(t+d);musNodes.push(n)}
function musLoopM(t0){musNodes=[];const B=BM,S16=B/4;
 CHM.forEach((c,ci)=>{const tc=t0+ci*8*B,tn=[hz(c[0]),hz(c[1]),hz(c[2]),hz(c[0])*2,hz(c[1])*2],pat=[0,2,4,3,1,2,4,3];
  c.forEach(n=>{mOsc('sawtooth',hz(n),tc,8*B,.02,{cut:700,att:2,rel:2,det:-9,verb:.7});mOsc('triangle',hz(n)*2,tc,8*B,.02,{att:2,rel:2,det:6,verb:.6})});
  for(let b=0;b<8;b++){mOsc('sawtooth',hz(c[0])/2,tc+b*B,B*.45,.13,{cut:380,rel:.1});if(b%2)mOsc('sawtooth',hz(c[0])/2,tc+b*B+B*.75,B*.2,.08,{cut:380,rel:.05})}
  for(let k=0;k<16;k++)mOsc('triangle',tn[pat[k%8]]*2,tc+k*B/2,B/2*.6,.045,{rel:.15,echo:.5,verb:.3});
  mOsc('sine',1760,tc,1.2,.03,{att:.005,rel:1,echo:.7,verb:.6})});
 let t=t0;for(let i=0;i<MELM.length;i+=2){const d=+MELM[i+1]*B;mOsc('square',hz(MELM[i]),t,d,.06,{cut:2400,att:.02,rel:.2,echo:.6,verb:.45});mOsc('triangle',hz(MELM[i])/2,t,d,.05,{rel:.2});t+=d}
 for(let b=0;b<64;b++){const tb=t0+b*B,inBar=b%4,end=b%32>=30;
  if(!end){if(inBar===0)mKick(tb,.6);if(inBar===1)mKick(tb+B/2,.4);if(inBar===2)mSnare(tb,.32,1.3);for(let h=0;h<4;h++)mHat(tb+h*S16,h%2?.02:.035)}
  else for(let r=0;r<4;r++)mTom(tb+r*S16,[220,196,165,147,131,117,98,87][(b%32-30)*4+r])}
 mCrash(t0);mWind(t0,16*B);mWind(t0+32*B,16*B);
 const len=64*B;musT=setTimeout(()=>musLoopM(t0+len),(t0+len-AC.currentTime-.8)*1000)}
// ---- Ganymede theme "Glace": E minor / lydian shimmer, 84 BPM — glassy pad, Jupiter drone, crystal bells & celesta, soft pulse, ice cracks, polar wind
const BG=60/84,
 CHG=[['E3','G3','B3','F#4'],['C3','G3','B3','E4'],['B2','G3','D4','F#4'],['F#2','A3','D4','E4'],['A2','C4','E4','B4'],['C3','E3','B3','F#4'],['B2','E3','F#3','A3'],['B2','D#3','F#3','A3']],
 MELG='E5 4 B4 2 E5 2 F#5 3 G5 1 F#5 2 D5 2 E5 8 R 2 G5 2 A5 2 B5 2 C6 3 B5 1 A5 2 G5 2 F#5 4 D5 4 E5 2 F#5 2 G5 2 A5 2 F#5 6 D#5 2'.split(' ');
function gBell(f,t,v){mOsc('sine',f,t,1.6,v,{att:.002,rel:1.4,echo:.6,verb:.7});mOsc('sine',f*3.01,t,.5,v*.25,{att:.002,rel:.45,verb:.6});mOsc('sine',f*5.4,t,.18,v*.08,{att:.001,rel:.15})}
function gCrack(t){const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();n.buffer=nz();f.type='highpass';f.frequency.value=3000;n.connect(f);f.connect(g);g.connect(musG);const sv=AC.createGain();sv.gain.value=.8;g.connect(sv);sv.connect(busV);
 g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);n.start(t);n.stop(t+.1);musNodes.push(n)}
function musLoopG(t0,first=true){musNodes=[];const B=BG,S16=B/4;
 CHG.forEach((c,ci)=>{const tc=t0+ci*8*B,tn=c.map(hz),pat=[0,2,3,1,2,3,0,3],sk=[1,0,1,1,0,1,1,0];
  c.forEach((n,j)=>{mOsc('triangle',hz(n)*2,tc,8*B+1.2,.016,{att:1.2,rel:1.2,det:j%2?7:-7,verb:.8});mOsc('sawtooth',hz(n),tc,8*B+1.2,.008,{cut:900,att:1.4,rel:1.2,det:-11,verb:.8})});
  mOsc('sine',tn[0]/2,tc,8*B+.8,.11,{att:.8,rel:.8});mOsc('sine',tn[0]/4,tc,8*B+.8,.06,{att:.8,rel:.8,det:4});
  for(let k=0;k<16;k++)if(sk[k%8]||ci%2)gBell(tn[pat[k%8]]*4,tc+k*B/2,.03);
  for(let b=0;b<8;b+=2)mOsc('sine',tn[0],tc+b*B,B*.9,.07,{att:.01,rel:.4,cut:0})});
 let t=t0;for(let i=0;i<MELG.length;i+=2){const d=+MELG[i+1]*B;if(MELG[i]!=='R'){gBell(hz(MELG[i]),t,.055);mOsc('triangle',hz(MELG[i]),t,d,.035,{att:.05,rel:.4,echo:.5,verb:.5})}t+=d}
 for(let b=0;b<64;b++){const tb=t0+b*B,half=!first||b>=32;
  if(b%4===0)mKick(tb,.4);if(half&&b%4===2)mKick(tb+B/2,.25);
  if(half&&b%4===2)mSnare(tb,.12,1.6);
  mHat(tb+B/2,.018);if(half)mHat(tb+3*S16,.012);
  if(b%8===7&&Math.random()<.6)gCrack(tb+S16*(1+Math.floor(Math.random()*3)))}
 if(first)mCrash(t0);mWind(t0+8*B,32*B);mWind(t0+36*B,36*B);
 const len=64*B;musT=setTimeout(()=>musLoopG(t0+len,false),(t0+len-AC.currentTime-.8)*1000)}
// ---- Dyson theme "Essaim": D minor, 120 BPM, epic — brass stack, choir, string ostinato, timpani, two symmetric 32-beat halves for a seamless loop
const BD=60/120,
 CHD=[['D3','F3','A3'],['A#2','D3','F3'],['F3','A3','C4'],['C3','E3','G3'],['D3','F3','A3'],['A#2','D3','F3'],['G2','A#2','D3'],['A2','C#3','E3']],
 MELD='D5 3 F5 1 A5 4 G5 3 F5 1 D5 4 C5 3 D5 1 F5 2 A5 2 G5 6 E5 2 A5 3 D6 1 C6 2 A5 2 A#5 3 A5 1 F5 4 G5 3 A5 1 A#5 2 D6 2 C#6 6 E5 2'.split(' ');
function musLoopD(t0){musNodes=[];const B=BD,S16=B/4;
 CHD.forEach((c,ci)=>{const tc=t0+ci*8*B,tn=c.map(hz);
  tn.forEach((f,j)=>{mOsc('sawtooth',f*2,tc,8*B+.5,.02,{cut:1500,att:.25,rel:.5,det:j%2?8:-8,verb:.5});mOsc('triangle',f*4,tc,8*B+.5,.013,{att:.8,rel:.5,verb:.8,det:j%2?-5:5})});
  for(let k=0;k<16;k++){const f=tn[0]/2*(k%4===2?2:1);mOsc('sawtooth',f,tc+k*B/2,B/2*.7,.1,{cut:520,rel:.05})}
  for(let k=0;k<32;k++)if(k%2===0||ci%2)mOsc('square',tn[[0,1,2,1][k%4]]*4,tc+k*S16,S16*.7,.016,{cut:3000,rel:.02,echo:.2})});
 let t=t0;for(let i=0;i<MELD.length;i+=2){const d=+MELD[i+1]*B,f=hz(MELD[i]);mOsc('sawtooth',f,t,d,.04,{cut:2600,att:.03,rel:.15,echo:.35,verb:.4});mOsc('square',f/2,t,d,.028,{cut:1800,att:.03,rel:.15});t+=d}
 for(let b=0;b<64;b++){const tb=t0+b*B,bb=b%32;
  if(bb<28){mKick(tb,b%2?.45:.7);if(b%4===0)mTom(tb,98,.35);if(b%2===1)mSnare(tb,.28,1.4);mHat(tb+B/2,.03);mHat(tb,.015)}
  else{for(let r=0;r<4;r++)mSnare(tb+r*S16,.08+.05*(bb-28)+.02*r,1);mKick(tb,.6);mTom(tb,[147,131,117,98][bb-28],.4)}}
 mCrash(t0);mCrash(t0+32*B);mRiser(t0+28*B,4*B);mRiser(t0+60*B,4*B);
 const len=64*B;musT=setTimeout(()=>musLoopD(t0+len),(t0+len-AC.currentTime-.8)*1000)}
function musStop(){clearTimeout(musT);musT=null;if(musG){musNodes.forEach(n=>{try{n.stop()}catch(e){}});musNodes=[];musG.disconnect();musG=null}}
function play(k){try{
 if(k==='buy')tone(880,0,.07,'triangle',.06);
 else if(k==='moo'){const o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime;o.type='sawtooth';f.type='lowpass';f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(1100,t+.25);f.frequency.linearRampToValueAtTime(400,t+.9);
  o.frequency.setValueAtTime(150,t);o.frequency.linearRampToValueAtTime(170,t+.2);o.frequency.linearRampToValueAtTime(115,t+.9);o.connect(f);f.connect(g);g.connect(OUT);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.08);g.gain.setValueAtTime(.12,t+.6);g.gain.exponentialRampToValueAtTime(.001,t+.95);o.start(t);o.stop(t+1)}
 else if(k==='abduct'){const o=AC.createOscillator(),l=AC.createOscillator(),lg=AC.createGain(),g=AC.createGain(),t=AC.currentTime;o.type='square';l.type='sine';l.frequency.value=9;lg.gain.value=40;
  l.connect(lg);lg.connect(o.frequency);o.frequency.setValueAtTime(260,t);o.frequency.exponentialRampToValueAtTime(1300,t+2.2);o.connect(g);g.connect(OUT);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+.15);g.gain.setValueAtTime(.035,t+1.9);g.gain.exponentialRampToValueAtTime(.001,t+2.4);o.start(t);l.start(t);o.stop(t+2.45);l.stop(t+2.45);
  tone(1568,2.3,.08,'square',.04);tone(2093,2.38,.18,'square',.04)}
 else if(k==='cd')tone(880,0,.09,'square',.05);
 else if(k==='go')[1320,1760].forEach((f,i)=>tone(f,i*.08,.2,'square',.05));
 else if(k==='launch'){const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime;n.buffer=nz();n.loop=true;f.type='lowpass';f.frequency.setValueAtTime(180,t);f.frequency.linearRampToValueAtTime(900,t+1.6);f.frequency.linearRampToValueAtTime(260,t+3.6);
  n.connect(f);f.connect(g);g.connect(OUT);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.35,t+.4);g.gain.setValueAtTime(.35,t+1.8);g.gain.exponentialRampToValueAtTime(.001,t+3.7);n.start(t);n.stop(t+3.8);
  [262,330,392,523].forEach((fq,i)=>tone(fq,.2+i*.12,.3,'square',.04))}
 else if(k==='cash'){const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime;n.buffer=nz();f.type='bandpass';f.frequency.value=3000;n.connect(f);f.connect(g);g.connect(OUT);
  g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.06);n.start(t);n.stop(t+.07);
  tone(1047,.05,.05,'square',.06);tone(1568,.1,.05,'square',.06);[2093,2637].forEach(f=>tone(f,.16,.45,'square',.045))}
 else if(k==='thunder'){const n=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(),t=AC.currentTime+.5;n.buffer=nz();n.loop=true;f.type='lowpass';f.frequency.setValueAtTime(420,t);f.frequency.exponentialRampToValueAtTime(70,t+2);n.connect(f);f.connect(g);g.connect(OUT);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.13,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+2.300);n.start(t);n.stop(t+2.400)}
 else if(k==='shot'){tone(1800,0,.03,'square',.05);tone(900,.07,.04,'square',.05)}
 else if(k==='lvl')[523,659,784].forEach((f,i)=>tone(f,i*.07,.16,'triangle',.07));
 else if(k==='ach')[784,988,1175,1568].forEach((f,i)=>tone(f,i*.08,.22,'sine',.08));
 else if(k==='pres')[262,330,392,523,659,784,1047].forEach((f,i)=>tone(f,i*.06,.3,'triangle',.07))}catch(e){}}
// ---- Radio "Lofi du garage" : fa majeur, 76 BPM — accords doux, batterie feutrée, quelques notes de cloche
const BL=60/76,CHL=[['F3','A3','C4','E4'],['E3','G3','B3','D4'],['D3','F3','A3','C4'],['C3','E3','G3','B3'],['F3','A3','C4','E4'],['G3','B3','D4','F4'],['A3','C4','E4','G4'],['C3','E3','G3','B3']],
 MELL='A4 1 C5 1 E5 2 D5 1 C5 1 R 2 G4 1 A4 1 B4 3 R 3 A4 1 C5 1 D5 2 C5 1 A4 1 R 2 G4 4 R 4 C5 1 E5 1 G5 2 E5 1 C5 1 R 2 D5 1 F5 1 E5 3 R 3 E5 2 D5 1 C5 1 A4 2 R 2 G4 5 R 3'.split(' ');
function musLoopL(t0){musNodes=[];const B=BL;
 CHL.forEach((c,ci)=>{const tc=t0+ci*8*B;c.forEach((n,j)=>{for(const o of [0,2.5,4,6.5])mOsc('triangle',hz(n),tc+o*B+j*.018,B*1.7,.03,{cut:1100,att:.02,rel:.7,verb:.35,det:j%2?5:-5})});mOsc('sine',hz(c[0])/2,tc,3.2*B,.13,{att:.02,rel:.5});mOsc('sine',hz(c[0])/2,tc+4*B,3.2*B,.11,{att:.02,rel:.5})});
 let t=t0;for(let i=0;i<MELL.length;i+=2){const d=+MELL[i+1]*B;if(MELL[i]!=='R')mOsc('sine',hz(MELL[i]),t,d,.055,{att:.01,rel:.3,echo:.4,verb:.5});t+=d}
 for(let b=0;b<64;b++){const tb=t0+b*B;if(b%4===0||b%8===6)mKick(tb,.32);if(b%4===2)mSnare(tb,.07,.8);mHat(tb,.012);mHat(tb+B*.58,.018)}
 const len=64*B;musT=setTimeout(()=>musLoopL(t0+len),(t0+len-AC.currentTime-.8)*1000)}
let radio='';
const THEMES={L:[()=>BL,t=>musLoopL(t)],E:[()=>BEAT,t=>musLoop(t)],M:[()=>BM,t=>musLoopM(t)],G:[()=>BG,t=>musLoopG(t)],D:[()=>BD,t=>musLoopD(t)]};
function musStart(){if(!musicOn||!AC||musG)return;musG=AC.createGain();musG.gain.value=.32;musG.connect(OUT);const T=THEMES[radio||want];mBus(T[0]());T[1](AC.currentTime+.15)}
/** Sons du jeu. unlock() doit être appelé sur un geste : les navigateurs refusent le son avant. */
window.gameAudio={
 unlock(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();OUT=AC.createDynamicsCompressor();OUT.connect(AC.destination)}catch(e){AC=null;return}}else if(AC.state==='suspended')AC.resume();musStart()},
 /** Joue un bruitage : buy, cash, lvl, ach, pres, cd, go, launch, moo, abduct, thunder, shot. */
 sfx(k){if(soundOn&&AC&&AC.state==='running')play(k)},
 /** Joue une seule note : fréquence et durée en secondes. */
 note(f,d){if(soundOn&&AC&&AC.state==='running')try{tone(f,0,d,'triangle',.12)}catch(e){}},
 /** Change de thème : 'E', 'M', 'G' ou 'D'. */
 theme(k){if(k===want)return;want=k;if(musG&&!radio){musStop();musStart()}},
 /** Station choisie : 'L', 'E', 'M', 'G', 'D', ou vide pour suivre le monde affiché. */
 set radio(k){k=THEMES[k]?k:'';if(k===radio)return;radio=k;if(musG){musStop();musStart()}},
 set music(v){musicOn=v;if(v)musStart();else musStop()},get music(){return musicOn},
 set sound(v){soundOn=v},get sound(){return soundOn},
 pause(p){if(AC){if(p)AC.suspend();else AC.resume()}},
};
})();
