// Run externally on a schedule, outside Netlify. Pin both IDs per release.
const {chromium}=require('playwright');
const env=process.env;
async function check(url){
 const browser=await chromium.launch({executablePath:env.CHROME_PATH});
 try{
  const p=await browser.newPage({serviceWorkers:'block'});
  await p.route('**/*',r=>new URL(r.request().url()).origin===url?r.continue():r.abort());
  const response=await p.goto(url,{timeout:20000});
  if(!response.ok()||new URL(p.url()).origin!==url)return false;
  await p.fill('#quick-title','Health check',{timeout:8000});
  await p.press('#quick-title','Enter');
  await p.getByText('Health check',{exact:true}).first().waitFor({timeout:6000});
  return new URL(p.url()).pathname==='/';
 }catch{return false}finally{await browser.close()}
}
async function monitor(api,probe,wait,config){
 const {EXPECTED_DEPLOY:current,GOOD_DEPLOY:good}=config;
 if(![current,good].every(id=>/^[a-f0-9]{24}$/.test(id))||current===good)throw Error('Pin two distinct deploy IDs');
 const active=async()=> (await api('')).published_deploy?.id;
 if(await active()!==current)return 'Unrelated release. No change.';
 for(let i=0;i<3;i++){
  if(i)await wait();
  if(await probe('https://zadlist.netlify.app'))return 'Healthy';
 }
 const backup=await api('/deploys/'+good);
 if(backup.id!==good||backup.state!=='ready'||backup.context!=='production'||!/^https:\/\/[a-z0-9-]+--zadlist\.netlify\.app$/.test(backup.deploy_ssl_url)||!await probe(backup.deploy_ssl_url))throw Error('Backup not healthy or inaccessible. No change.');
 if(await active()!==current||await probe('https://zadlist.netlify.app'))return 'Recovered or changed';
 if(config.ARM_ROLLBACK!=='yes')return 'Dry run. Would restore '+good;
 if(await active()!==current)return 'Release changed';
 await api('/deploys/'+good+'/restore','POST');
 await wait();
 if(await active()!==good||!await probe('https://zadlist.netlify.app'))throw Error('Check production manually after restore');
 return 'Restored '+good;
}
module.exports=monitor;
if(require.main===module){
 const api=async(path,method='GET')=>{
  if(!env.NETLIFY_TOKEN||!env.SITE_ID||!/^[a-f0-9-]+$/.test(env.SITE_ID))throw Error('Missing private configuration');
  const r=await fetch('https://api.netlify.com/api/v1/sites/'+env.SITE_ID+path,{method,redirect:'error',signal:AbortSignal.timeout(15000),headers:{Authorization:'Bearer '+env.NETLIFY_TOKEN}});
  if(!r.ok)throw Error('Netlify status '+r.status);
  return method==='GET'?r.json():null;
 };
 monitor(api,check,()=>new Promise(r=>setTimeout(r,30000)),env).then(console.log).catch(e=>{console.error(e.message);process.exitCode=1});
}
