// On-demand, local inference. Only model/runtime downloads cross the network.
self.onmessage=async({data})=>{
 try{
   const base='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/'
   const {pipeline,env}=await import(base+'transformers.min.js')
   env.allowLocalModels=false
   env.backends.onnx.wasm.numThreads=1
   const {audio,language}=data
   const model=language==='en'?'Xenova/whisper-tiny.en':'Xenova/whisper-tiny'
   const asr=await pipeline('automatic-speech-recognition',model,{
     device:'wasm',dtype:'q8',progress_callback:p=>{
       if(p.status==='progress')postMessage({status:'Loading '+p.file.split('/').pop()+' · '+Math.round(p.progress)+'%'})
     }
   })
   postMessage({status:'Listening locally…'})
   const options={...(language==='hi'?{language:'hindi',task:'transcribe'}:{}),chunk_length_s:30,stride_length_s:5}
   // Segment timing keeps Devanagari combining marks with their syllables.
   let result=await asr(audio,{...options,return_timestamps:language==='en'?'word':true})
   if(!result.chunks?.some(c=>Number.isFinite(c.timestamp?.[0]))&&result.text?.trim()){
     result=await asr(audio,{...options,return_timestamps:true})
   }
   postMessage({chunks:result.chunks})
 }catch(e){postMessage({error:String(e.message||e).slice(0,140)})}
}
