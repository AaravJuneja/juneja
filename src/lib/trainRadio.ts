export const RADIO_STATIONS=[
  {id:"mellow",name:"Radio Paradise Mellow Mix",url:"https://stream.radioparadise.com/mellow-128",homepage:"https://radioparadise.com/listen/stream-links",provider:"Radio Paradise"},
  {id:"jazz24",name:"Jazz24",url:"https://knkx-live-a.edge.audiocdn.com/6285_64k",homepage:"https://www.jazz24.org/ways-to-listen/",provider:"Jazz24"},
  {id:"ambient",name:"Ambient Sleeping Pill",url:"https://radio.stereoscenic.com/asp-s",homepage:"https://ambientsleepingpill.com/",provider:"Ambient Sleeping Pill"},
  {id:"kexp",name:"KEXP",url:"https://kexp.streamguys1.com/kexp160.aac",homepage:"https://www.kexp.org/streaming-urls/",provider:"KEXP"},
] as const;

export type RadioStation = typeof RADIO_STATIONS[number];
export function radioStation(source:string) {return RADIO_STATIONS.find(station=>station.id===source);}
export function radioVolume(value:number) {return Number.isFinite(value)?Math.min(1,Math.max(0,value)):1;}
export function defaultRadioSource(morning:boolean):RadioStation["id"] {return morning?"jazz24":"mellow";}
export function radioNotePhase(now:number,index:number) {return ((now/2200+index/6)%1+1)%1;}
