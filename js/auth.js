/* NEXT UNIVERSE – login (Supabase Auth) and cloud save.
   Works only where the game is hosted on its own site: pages on claude.ai cannot reach outside servers. */
const NUAuth=(()=>{
  const cfg=window.NU_CONFIG||{};let sb=null,user=null,pushT=0,lastPush=0;
  const ready=()=>!!sb;
  function init(){
    if(!cfg.supabaseUrl||!cfg.supabaseAnonKey||!window.supabase)return false;
    try{sb=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey,{auth:{persistSession:true,detectSessionInUrl:true}})}catch(e){sb=null}
    return ready()}
  const err=e=>{const m=(e&&e.message)||String(e);
    if(/Invalid login/i.test(m))return 'อีเมลหรือรหัสผ่านไม่ถูกต้อง';
    if(/already registered|already exists/i.test(m))return 'อีเมลนี้สมัครไว้แล้ว ลองเข้าสู่ระบบแทน';
    if(/Email not confirmed/i.test(m))return 'ยังไม่ได้ยืนยันอีเมล เปิดลิงก์ในอีเมลก่อน';
    if(/Password should be/i.test(m))return 'รหัสผ่านต้องยาวอย่างน้อย 6 ตัว';
    if(/Failed to fetch|NetworkError|Load failed/i.test(m))return 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้';
    return m};
  async function session(){if(!ready())return null;try{const {data}=await sb.auth.getSession();user=data.session?data.session.user:null}catch(e){user=null}return user}
  async function signUp(email,pw,name){if(!ready())throw new Error('offline');
    const {data,error}=await sb.auth.signUp({email,password:pw,options:{data:{display_name:name},emailRedirectTo:location.origin+location.pathname}});
    if(error)throw new Error(err(error));user=data.user;return{needConfirm:!data.session}}
  async function signIn(email,pw){if(!ready())throw new Error('offline');
    const {data,error}=await sb.auth.signInWithPassword({email,password:pw});if(error)throw new Error(err(error));user=data.user;return user}
  async function oauth(provider){if(!ready())throw new Error('offline');
    const {error}=await sb.auth.signInWithOAuth({provider,options:{redirectTo:location.origin+location.pathname}});if(error)throw new Error(err(error))}
  const google=()=>oauth('google');
  async function resetPw(email){if(!ready())throw new Error('offline');
    const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname});if(error)throw new Error(err(error))}
  async function signOut(){if(ready()){try{await sb.auth.signOut()}catch(e){}}user=null}
  const name=()=>user?(user.user_metadata&&(user.user_metadata.display_name||user.user_metadata.full_name||user.user_metadata.name))||user.email:'ผู้เยี่ยมชม';
  /* cloud save: one row per player in table `saves` (see docs/supabase_setup.sql) */
  async function pull(){if(!ready()||!user)return null;
    const {data,error}=await sb.from('saves').select('data,updated_at').eq('user_id',user.id).maybeSingle();
    if(error)throw new Error(err(error));return data}
  async function push(save){if(!ready()||!user)return;
    const {error}=await sb.from('saves').upsert({user_id:user.id,data:save,updated_at:new Date().toISOString()});
    if(error)console.warn('cloud save failed',error.message);else lastPush=Date.now()}
  function queuePush(save){if(!ready()||!user)return;clearTimeout(pushT);pushT=setTimeout(()=>push(JSON.parse(JSON.stringify(save))),1500)}
  return{init,ready,session,signUp,signIn,google,oauth,resetPw,signOut,name,pull,push,queuePush,get user(){return user},get lastPush(){return lastPush}}
})();
