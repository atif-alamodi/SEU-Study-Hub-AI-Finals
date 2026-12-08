const fs=require('fs'),vm=require('vm'),{spawnSync}=require('child_process');
const key=process.argv[2],scope={window:{}};
vm.createContext(scope);vm.runInContext(fs.readFileSync('python-'+key+'.js','utf8'),scope);
const labs=scope.window.PY_LABS[key];let total=0,failed=0;
for(const [lesson,examples] of Object.entries(labs)){
 for(const [i,ex] of examples.entries()){
  if(ex.external)continue;
  total++;
  const p=spawnSync('python',['-c',ex.c],{encoding:'utf8',timeout:120000,maxBuffer:4*1024*1024,env:{...process.env,MPLBACKEND:'Agg',OMP_NUM_THREADS:'1',OPENBLAS_NUM_THREADS:'1'}});
  if(p.status!==0){failed++;console.log('FAIL',key,lesson,i+1,ex.t,p.error?.message||p.stderr)}
  else console.log('PASS',key,lesson,i+1,ex.t);
 }
}
console.log(JSON.stringify({key,total,failed}));process.exit(failed?1:0);