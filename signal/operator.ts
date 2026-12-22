// A pair of overhead workstations assembled from keyboard rows, arms and headsets.
export function operator(right:boolean){
 const jacket=right?'#c06849':'#c79963'
 const hair=right?'#392424':'#392e32'
 const keys=[12,12,11,10].map((n,i)=>Array.from({length:n},(_,j)=>
   `<rect x="${69+i*2+j*8}" y="${112+i*8}" width="7" height="6" rx="1"/>`).join('')).join('')
 return `<svg aria-hidden="true" viewBox="0 0 240 240">
 <circle cx="120" cy="119" r="104" fill="#ffffff05" stroke="#d7b68d44" stroke-dasharray="3 6"/>
 <g transform="rotate(${right?16:-16} 120 120)">
 <ellipse cx="120" cy="130" rx="89" ry="71" fill="#100b0966"/>
 <rect x="58" y="45" width="124" height="64" rx="6" fill="#b4a69a"/>
 <rect x="64" y="51" width="112" height="52" rx="2" fill="#332a2b"/>
 <path d="M74 63h32m6 0h8m-46 8h43m-43 8h9m4 0h40m-53 8h20" stroke="#ffc66c" stroke-width="3"/>
 <circle cx="150" cy="76" r="13" fill="#cf6846"/><ellipse cx="150" cy="76" rx="21" ry="5" fill="none" stroke="#fff0c3" transform="rotate(-27 150 76)"/>
 <rect x="58" y="107" width="124" height="54" rx="5" fill="#dac9b3"/>
 <g fill="#504341">${keys}</g><rect x="98" y="145" width="42" height="6" rx="2" fill="#504341"/>
 <path d="M94 194Q18 191 71 142M146 194Q222 191 169 142" stroke="${jacket}" stroke-linecap="round" stroke-width="32" fill="none"/>
 ${[0,1].map(i=>`<g transform="${i?'translate(240 0) scale(-1 1)':''}"><path class="tap" d="M63 138l18-19q4-3 5 1l-7 8 13-11q4 0 2 4l-8 10 12-8q4 1 0 6l-11 11 9-3q5 1-2 7l-18 7Z" fill="#f4bb92"/></g>`).join('')}
 <rect x="65" y="172" width="110" height="49" rx="24" fill="${jacket}"/>
 <circle cx="120" cy="177" r="36" fill="${hair}"/><circle cx="102" cy="159" r="18" fill="${hair}"/>
 <path d="M81 180Q117 164 159 180" fill="none" stroke="#191617" stroke-width="9"/>
 <path d="M81 172v15m78-15v15" stroke="#ffb963" stroke-width="14" stroke-linecap="round"/>
 </g></svg>`
}
