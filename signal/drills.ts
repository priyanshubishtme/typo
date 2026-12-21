// Mirror pairs first, then reaches. Only use previously introduced letters in
// the first two rows. Each warm-up is independent of the repair challenge.
export const drills=[
 [
  ['Find the bumps','fj jf','fj jf ff jj fj jf','Keep your index fingers on the small ridges on F and J.'],
  ['Middle and ring','dk sl','dk dk sl sl flask asks lad','Rest D and K under your middle fingers. S and L belong to the rings.'],
  ['Pinkies and centre','a; gh','a; ;a gh hg gala hall hash;','Keep both wrists still. Use the index fingers for G and H.']
 ],
 [
  ['Short reach','fr ju','frf juj fur jar jury','Reach toward R or U with an index finger, then come home.'],
  ['Outer columns','aq sw de ki lo ;p','aqua wise kite pork lake spell','Let the fingertip move up and slightly left.'],
  ['Across the middle','ft jy','try type treaty fifty style','Share the middle between the two index fingers.']
 ],
 [
  ['Curl under','fv jm','firm film move five','Curl F toward V and J toward M. Relax after every pair.'],
  ['Outside edge','az sx dc','zinc exact code zone coax','Keep the non-typing fingers near the home row.'],
  ['Centre line','fb jn','bench band cabin beacon','Use the left index for B and right index for N.']
 ],
 [
  ['Opposite Shift','Aa Jj','Ava Kai Mira Kabir','Type A with the left pinky while your right pinky holds Shift.'],
  ['Breathing room',', . ;','Wait, Mira. Hold on; wait.','Reach down from K and L to type comma and period.'],
  ['Open channel','? ! :','Earth: Is it you? Yes!','Hold left Shift for the question mark and right Shift for the exclamation mark.']
 ],
 [
  ['Lower digits','1 2 3','121 232 313 12 23 31','Use your left pinky, ring and middle fingers.'],
  ['Two columns','4 5 6 7','45 54 67 76 4567','Share the reach between your index fingers.'],
  ['Outer digits','8 9 0','890 098 80 90 09','Move from K, L and semicolon and return between groups.']
 ],
 [
  ['Left bank','! @ # $ %','!1 @2 #3 $4 %5','Hold right Shift while the left hand climbs the number row.'],
  ['Right bank','^ & * ( )','^6 &7 *8 (9 )0','Reverse the grip. Left Shift stays down while you reach.'],
  ['Brackets','[ ] { } = +','[a] + {b} = 12','Use the right pinky and add left Shift to change the brackets.']
 ],
 [
  ['Read ahead','one more beat','Watch the lights above the pier fade away.','Read one word ahead and let the thumb add each space.'],
  ['Short bursts','go go go','The last bus is here. Run for the door!','Keep the pauses between words as short as the gaps inside them.'],
  ['Even rhythm','a steady hand','Two taps, then a long one. The radio wakes at 5:10.','Use a pace you can hold across the entire message.']
 ]
]
export function reviewText(keys:string[]){
 const bank='able above black bright bunker calm cabin drift earth ferry glow great home hollow island join jet key kettle line lamp moss music night north open orbit pulse quick quiet route river sky space top train unit view voice water wave exact exit yellow zero zoom'.split(' ')
 return keys.map(k=>{
   const words=bank.filter(w=>w.includes(k))
   return [k+k,words[0]??'f'+k,words[1]??k+'j',k].join(' ')
 }).join(' ')
}
