export type Point=[number,number,number]
export const targets:{name:string,at:Point,r:number,task:string,probe:string,chart:number}[]=[
 {name:'Earth',at:[6.24,4.72,-21.54],r:3.72,task:'Map the moving cloud cover above the oceans.',probe:'Weather camera',chart:2},
 {name:'Mars',at:[-10,4,-23],r:2.1,task:'Collect a sample of red soil from the surface.',probe:'Rock drill',chart:3},
 {name:'Saturn',at:[12,1,-9],r:2.3,task:'Measure tiny ice particles passing through the rings.',probe:'Particle counter',chart:5},
 {name:'Neptune',at:[-11,-4,-6],r:2.25,task:'Measure how quickly the winds travel through the atmosphere.',probe:'Wind gauge',chart:7},
 {name:'Mercury',at:[-7,8,-13],r:1.24,task:'Measure the surface temperature across the day and night sides.',probe:'Thermometer',chart:0},
 {name:'Venus',at:[2,-4,-12],r:1.75,task:'Measure the pressure beneath a dense blanket of clouds.',probe:'Barometer',chart:1},
 {name:'Jupiter',at:[-1,4,-29],r:3.3,task:'Listen for radio bursts from the largest planet.',probe:'Radio antenna',chart:4},
 {name:'Uranus',at:[11,-3,-28],r:2,task:'Measure the angle of the magnetic field.',probe:'Magnetometer',chart:6}
]

export const gates:Point[]=[[0,2.27,-10],[2,2.9,-14],[1,2,-18]]
export const flight={active:false,gate:0,bank:0,thrust:false}

export const patrol=[
 {label:'Air filter',code:'oxygen stable',at:[-3.06,1.6,2.3] as Point,turn:Math.PI/2},
 {label:'Battery bank',code:'charge ready',at:[3.06,1.6,2.3] as Point,turn:-Math.PI/2},
 {label:'Airlock',code:'clear to launch',at:[0,1.6,4.86] as Point,turn:Math.PI}
]
