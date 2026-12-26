import {preview} from 'vite'
export default async function serveBuild(){
 const app=await preview({preview:{host:'127.0.0.1',port:4367,strictPort:true},logLevel:'error'})
 return async()=>{await app.close()}
}
