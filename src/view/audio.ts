import type {Options} from '../core/save'

declare const __BUNDLED_TRACK__:string
const musicSource=typeof __BUNDLED_TRACK__==='string'?__BUNDLED_TRACK__:'./watch.mp3'

// Unlock on the first real interaction. Voice count is bounded by short envelopes.
const cues:Record<string,[number,number,number,OscillatorType]>={
 click:[660,390,.044,'triangle'],build:[165,65,.12,'square'],cast:[380,1010,.2,'sine'],
 leak:[158,60,.38,'sawtooth'],coin:[1000,1370,.078,'sine'],wave:[160,280,.36,'triangle'],
 win:[310,950,.74,'triangle'],loss:[220,60,.8,'triangle']
}
export class Mixer{
 private ctx?:AudioContext
 private music?:GainNode
 private loaded=false
 private lastCoin=0
 private hidden=false
 constructor(private getOptions:()=>Options,private report:(msg:string)=>void){}
 get playing(){return !!this.music&&this.ctx?.state==='running'&&this.music.gain.value>0.0001}
 hide(mute:boolean){
   this.hidden=mute
   this.update()
 }
 update(){
   const v=this.getOptions(),c=this.ctx
   if(!c)return
   if(!this.loaded&&v.music>0){
    this.loaded=true
    void fetch(musicSource).then(r=>r.arrayBuffer()).then(bytes=>c.decodeAudioData(bytes)).then(buffer=>{
      const track=c.createBufferSource()
      track.buffer=buffer
      track.loop=true
      track.loopStart=32/3
      track.loopEnd=Math.min(buffer.duration,64)
      this.music=c.createGain()
      this.music.gain.value=0
      track.connect(this.music).connect(c.destination)
      track.start()
      this.update()
    }).catch(()=>this.report('无法加载配乐，已保留音效'))
   }
   if(this.music)this.music.gain.setTargetAtTime(this.hidden?0:v.music*.135,c.currentTime,.08)
 }
 play(id:string){
   if(this.hidden||!window.AudioContext)return
   if(!this.ctx){
     this.ctx=new AudioContext()
     this.update()
   }
   const c=this.ctx
   if(c.state==='suspended')void c.resume()
   const v=this.getOptions(),time=c.currentTime
   if(!v.sound||!cues[id]||id==='coin'&&time-this.lastCoin<.14)return
   if(id==='coin')this.lastCoin=time
   const [start,end,duration,shape]=cues[id]
   const tone=c.createOscillator(),amp=c.createGain()
   const level=(shape==='sawtooth'||shape==='square'?.008:.019)*v.sound
   tone.type=shape
   tone.frequency.setValueAtTime(start,time)
   tone.frequency.exponentialRampToValueAtTime(end,time+duration)
   amp.gain.setValueAtTime(.0001,time)
   amp.gain.exponentialRampToValueAtTime(level,time+.006)
   amp.gain.exponentialRampToValueAtTime(.0001,time+duration)
   tone.connect(amp).connect(c.destination)
   tone.onended=()=>{tone.disconnect();amp.disconnect()}
   tone.start();tone.stop(time+duration+.004)
 }
}
