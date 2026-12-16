// Same-origin assets, loaded only after an explicit choice. No frames leave this worker.
let detector
async function unpack(file){
 const r=await fetch(new URL(file,self.location.href))
 if(!r.ok)throw Error(file+' '+r.status)
 const data=await r.arrayBuffer(),bytes=new Uint8Array(data)
 if(bytes[0]!==31||bytes[1]!==139)return bytes
 const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))
 return new Uint8Array(await new Response(stream).arrayBuffer())
}
async function prepare(){
 const [{HandLandmarker},wasm,model]=await Promise.all([import('./vision.mjs'),unpack('vision.bin'),unpack('palm.bin')])
 const url=URL.createObjectURL(new Blob([wasm],{type:'application/wasm'}))
 try{
 detector=await HandLandmarker.createFromOptions({
 wasmLoaderPath:new URL('vision-loader.js',location.href).href,wasmBinaryPath:url
 },{baseOptions:{modelAssetBuffer:model,delegate:'CPU'},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.55,minHandPresenceConfidence:.52,minTrackingConfidence:.5})
 }finally{URL.revokeObjectURL(url)}
 postMessage({ready:true})
}
onmessage=async({data})=>{
 try{
 if(data.init)await prepare()
 else postMessage({palms:detector.detectForVideo(data.frame,data.ts).landmarks})
 }catch(e){postMessage({error:String(e)})}
 finally{data.frame?.close()}
}
