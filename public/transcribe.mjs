// On-demand, local inference. Only model/runtime downloads cross the network.
self.onmessage=async({data})=>{
 try{
   const base='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/'
   const {pipeline,env}=await import(base+'transformers.min.js')
   env.allowLocalModels=false
   env.backends.onnx.wasm.numThreads=1
   const asr=await pipeline('automatic-speech-recognition','onnx-community/whisper-tiny.en',{
     device:'wasm',dtype:'q8',progress_callback:p=>{
       if(p.status==='progress')postMessage({status:'Loading '+p.file.split('/').pop()+' · '+Math.round(p.progress)+'%'})
     }
   })
   postMessage({status:'Listening locally…'})
   const result=await asr(data,{return_timestamps:'word',chunk_length_s:30,stride_length_s:5})
   postMessage({chunks:result.chunks})
 }catch(e){postMessage({error:String(e.message||e).slice(0,140)})}
}
