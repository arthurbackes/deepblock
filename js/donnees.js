/* État de l'app et lecture des données Supabase */
// ---- state
let me=null;          // {id, username, goal}
let mine={days:{},goal:6,subjects:[]};   // my data
let view=null;        // data currently shown (mine or a friend's)
let viewing=null;     // null = me, else {id, username}
let days={},goal=6,COL={},histN=14,ready=false;
const bm=b=>+b.m||45;
const n=s=>(days[s]?.blocks||[]).reduce((a,b)=>a+bm(b),0);
const cnt=s=>(days[s]?.blocks||[]).length;
const col=s=>COL[s]||"#9cb8b3";
const status=t=>{$("status").textContent=t};

// ---------- data layer ----------
async function fetchAll(q){ // pages of 1000 rows
 let out=[],from=0;
 for(;;){const{data,error}=await q().range(from,from+999);if(error)throw error;out=out.concat(data);if(data.length<1000)break;from+=1000}
 return out;
}
async function loadUser(uid){
 const [bl,dy,su,pr]=await Promise.all([
  fetchAll(()=>sb.from("blocks").select("id,day,subject,minutes,ended_at,created_at").eq("user_id",uid).order("created_at",{ascending:true}).order("id",{ascending:true})),
  fetchAll(()=>sb.from("days").select("day,closed_at").eq("user_id",uid)),
  sb.from("subjects").select("id,name,color,position").eq("user_id",uid).order("position").order("id"),
  sb.from("profiles").select("id,username,goal_hours").eq("id",uid).maybeSingle()
 ]);
 if(su.error)throw su.error;if(pr.error)throw pr.error;
 const d={};
 for(const b of bl){(d[b.day]=d[b.day]||{date:b.day,blocks:[],closed:null}).blocks.push({id:b.id,s:b.subject,m:b.minutes,at:b.ended_at||""})}
 for(const x of dy){if(d[x.day])d[x.day].closed=x.closed_at||null}
 return{days:d,goal:+(pr.data?.goal_hours)||6,subjects:su.data||[],username:pr.data?.username||""};
}
function show(data){
 view=data;days=data.days;goal=data.goal;
 COL={"Non précisé":"#5d8a88"};data.subjects.forEach(s=>COL[s.name]=safeCol(s.color));
 render();
}
let rev=0; // +1 à chaque bloc ajouté ou retiré : des données chargées avant sont périmées
async function refreshMine(){
 let v,d;
 do{while(busy)await new Promise(z=>setTimeout(z,50));v=rev;d=await loadUser(me.id)}while(busy||v!==rev);
 mine=d;
 const gs=goalSet();if(gs?.p){mine.goal=gs.g;goalPush(gs.g).then(x=>{if(!x.error)goalStore({...gs,p:0})},()=>{})} // pas encore confirmé : on renvoie
 me.goal=mine.goal;
 if(!viewing){show(mine);fillSubjects();tDraw();}
}
