let runtime=null,loading=null;
async function ready(){
 if(runtime)return runtime;
 if(!loading)loading=(async()=>{importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js");return await loadPyodide({indexURL:"https://cdn.jsdelivr.net/pyodide/v0.26.2/full/"})})();
 runtime=await loading;return runtime;
}
self.onmessage=async({data})=>{
 const id=data.id;const send=(type,value)=>self.postMessage({id,type,value});
 let ns=null,py=null,plot=false;
 try{
  send("status","تحميل محرك Python والمكتبات المطلوبة...");
  py=await ready();py.setStdout({batched:s=>send("stdout",s)});py.setStderr({batched:s=>send("stderr",s)});
  await py.loadPackagesFromImports(data.code);
  plot=/\bmatplotlib\b/.test(data.code);
  if(plot){
    await py.loadPackage("matplotlib");
    py.runPython("import matplotlib\nmatplotlib.use('Agg', force=True)\nimport matplotlib.pyplot as plt\nimport io, base64\nplt.close('all')\n_lab_images=[]\ndef _lab_show(*args, **kwargs):\n    for n in list(plt.get_fignums()):\n        fig=plt.figure(n)\n        buf=io.BytesIO()\n        fig.savefig(buf,format='png',dpi=110,bbox_inches='tight')\n        _lab_images.append(base64.b64encode(buf.getvalue()).decode('ascii'))\n        plt.close(fig)\nplt.show=_lab_show");
  }
  if(data.upload){const name=data.upload.name.replace(/[^a-zA-Z0-9_.-]/g,"_").replace(/^\.+/,"")||"data.bin";py.FS.writeFile("/tmp/"+name,new Uint8Array(data.upload.bytes));send("stdout","Uploaded file: /tmp/"+name);}
  send("status","يجري تنفيذ الكود...");
  ns=py.runPython("dict(__name__='__main__')");
  const result=await py.runPythonAsync(data.code,{globals:ns});
  if(result!==undefined&&result!==null){if(typeof result==="object"&&typeof result.destroy==="function")result.destroy();else send("stdout",String(result))}
  if(plot){
    py.runPython("_lab_show()");
    const proxy=py.globals.get("_lab_images");
    for(const img of proxy.toJs())send("plot",img);
    proxy.destroy();
  }
  send("done","اكتمل التنفيذ بنجاح.");
 }catch(e){send("error",String(e?.message||e));}
 finally{if(ns)ns.destroy();}
};