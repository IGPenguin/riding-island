"""Drums while a brown sail is about: none before she has seen it, closer is louder, silence when it leaves, and nothing with the music off. Also writes OUT/raid.wav to listen to."""
import base64
from strips import *
WAV="""async()=>{const {Band}=await import('/src/music.js'),R=22050,n=44,c=new OfflineAudioContext(1,R*n,R),b=new Band(c,c.destination,()=>.5),dt=.05;b.wait=.2;
 for(let i=1;i<n/dt-1;i++)c.suspend(Math.round(i*dt*R/128)*128/R).then(()=>{const t=i*dt;if(i===300)b.raid(.7,false);if(i===520)b.raid(1,true);if(i===700)b.raid(0);b.update({tod:.5,playing:true},dt);c.resume()});
 const d=(await c.startRendering()).getChannelData(0),rms=(a,z)=>{let s=0;for(let i=a*R|0;i<z*R;i++)s+=d[i]*d[i];return Math.sqrt(s/((z-a)*R))};
 const o=new Int16Array(d.length);for(let i=0;i<d.length;i++)o[i]=Math.max(-1,Math.min(1,d[i]))*32767;let s='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return {tune:rms(4,14),sail:rms(19,26),fight:rms(29,35),after:rms(42,43.5),peak:d.reduce((m,x)=>Math.max(m,Math.abs(x)),0),pcm:btoa(s)}}"""
def fn(g):
    setup(g); ev=g.evaluate; J=lambda js: T(g,js); J("S.save=()=>{};window.RD=[];S.c.sound.raid=(k,f)=>RD.push([+k.toFixed(2),!!f]);S.pirates.despawnRaid(false)"); go(g,1.2); last=lambda: ev("()=>RD.at(-1)")
    ok('no sail, no drums',last()==[0,False],last()); J("S.pirates.spawnNow();const r=S.pirates.raid;r.noticed=0;R.pos.set(r.landX,0,r.landZ);G.camSet(Math.atan2(r.landX-r.bx,r.landZ-r.bz))"); go(g,.6,ev("()=>{const r=S.pirates.raid;return Math.atan2(r.landX-r.bx,r.landZ-r.bz)}")); a=ev("()=>[S.pirates.raid.noticed,RD.at(-1)[0]]"); ok('not before she knows of it',a[0]==0 and a[1]==0,a)
    J("const r=S.pirates.raid;r.noticed=1"); go(g,.6); a=last(); go(g,9); b=last(); ok('a sail: quiet drums, and louder as it comes closer',a[0]<b[0]<=.7 and not b[1],(a,b))
    J("window.SV=S.standing.v;S.standing.v=100"); go(g,.6); ok('friends come without drums',last()[0]==0,last()); J("S.standing.v=SV"); go(g,.6)
    J("const r=S.pirates.raid;r.crew.forEach(p=>{p.onBoat=false});r.phase='out'"); go(g,.6); ok('it leaves: silence',last()[0]==0,last()); J("S.pirates.despawnRaid(false)"); go(g,.6); ok('and nothing afterwards',last()==[0,False],last())
    q=ev(WAV); pcm=base64.b64decode(q.pop('pcm')); import wave; w=wave.open(f'{OUT}/raid.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(22050); w.writeframes(pcm); w.close(); q={k:round(v,4) for k,v in q.items()}
    ok('subtle: about as loud as the tune, never a bang',.2<q['sail']/q['tune']<1.3 and q['fight']<2*q['tune'] and q['peak']<.6,q); ok('really silent afterwards',q['after']<q['sail']*.12,q['after'])
    n=ev("async()=>{const {Band}=await import('/src/music.js'),c=new AudioContext(),b=new Band(c);let n=0;b.drum=b.hit=()=>n++;b.set(false);b.raid(1,true);for(let i=0;i<99;i++)b.update({tod:.5,playing:true},.05);c.close();return n}"); ok('music switched off: no drums either',n==0,n); done()
if __name__=='__main__': run(fn,640,400)
