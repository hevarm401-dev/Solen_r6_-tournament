(() => {
  const cfg = window.SOLEN_CONFIG || {};
  const configured = cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY &&
    !cfg.SUPABASE_URL.includes("YOUR_") && !cfg.SUPABASE_ANON_KEY.includes("YOUR_");
  const $ = id => document.getElementById(id);
  const toast = msg => { const el=$("toast"); el.textContent=msg; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2600); };
  let db=null, currentUser=null, teams=[], matches=[];
  if (configured && window.supabase) db=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);

  const safe = s => String(s ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const teamName = id => teams.find(t=>t.id===id)?.name || "Unknown team";
  const logo = t => t.logo_url ? `<img class="team-logo" src="${safe(t.logo_url)}" alt="" onerror="this.style.display='none'">` : `<div class="team-placeholder">${safe((t.name||"?").slice(0,1).toUpperCase())}</div>`;
  function render(){
    $("teamCount").textContent=`${teams.length} TEAM${teams.length===1?"":"S"}`;
    $("teamsGrid").innerHTML=teams.length?teams.map(t=>`<article class="team-card">${logo(t)}<div><h3>${safe(t.name)}</h3><small>TOURNAMENT TEAM</small></div></article>`).join(""):`<div class="empty-state">No teams have been added yet.</div>`;
    $("matchesList").innerHTML=matches.length?matches.map(m=>{
      const done=m.status==="completed";
      return `<article class="match-card"><div class="match-team">${logoMini(teams.find(t=>t.id===m.team1_id))}<span>${safe(teamName(m.team1_id))}</span></div><div class="match-score"><small>${safe(m.stage||"MATCH")}</small>${done?`${m.score1} : ${m.score2}`:"VS"}</div><div class="match-team">${logoMini(teams.find(t=>t.id===m.team2_id))}<span>${safe(teamName(m.team2_id))}</span></div><div class="match-meta">${done?"FINAL": "UPCOMING"}<br>${m.match_date?new Date(m.match_date).toLocaleString():"Date TBA"}</div></article>`;
    }).join(""):`<div class="empty-state">No matches scheduled yet.</div>`;
    renderStandings();
    fillSelects();
  }
  function logoMini(t){return t?.logo_url?`<img class="mini-logo" src="${safe(t.logo_url)}" alt="">`:`<span class="team-placeholder" style="width:30px;height:30px;font-size:16px">${safe((t?.name||"?").slice(0,1).toUpperCase())}</span>`}
  function renderStandings(){
    const stats=teams.map(t=>({id:t.id,name:t.name,played:0,w:0,l:0,points:0,logo_url:t.logo_url}));
    matches.filter(m=>m.status==="completed").forEach(m=>{
      const a=stats.find(t=>t.id===m.team1_id),b=stats.find(t=>t.id===m.team2_id); if(!a||!b)return;
      a.played++;b.played++;
      if(Number(m.score1)>Number(m.score2)){a.w++;b.l++;a.points+=3}
      else if(Number(m.score2)>Number(m.score1)){b.w++;a.l++;b.points+=3}
      else {a.points++;b.points++}
    });
    stats.sort((a,b)=>b.points-a.points||b.w-a.w||a.name.localeCompare(b.name));
    $("standingsBody").innerHTML=stats.length?stats.map((t,i)=>`<tr><td>${String(i+1).padStart(2,"0")}</td><td><span class="standing-team">${logoMini(t)}${safe(t.name)}</span></td><td>${t.played}</td><td>${t.w}</td><td>${t.l}</td><td>${t.points}</td></tr>`).join(""):`<tr><td colspan="6" class="empty-cell">Standings will appear when teams and completed matches are added.</td></tr>`;
  }
  function fillSelects(){
    const teamOptions=teams.map(t=>`<option value="${t.id}">${safe(t.name)}</option>`).join("");
    ["teamOne","teamTwo","removeTeam"].forEach(id=>$(id).innerHTML=teamOptions||'<option value="">Add teams first</option>');
    const matchOptions=matches.map(m=>`<option value="${m.id}">${safe(teamName(m.team1_id))} vs ${safe(teamName(m.team2_id))}${m.status==="completed"?" (final)":""}</option>`).join("");
    ["scoreMatch","removeMatch"].forEach(id=>$(id).innerHTML=matchOptions||'<option value="">No matches yet</option>');
  }
  async function load(){
    if(!db){$("teamsGrid").innerHTML='<div class="empty-state">Connect Supabase to publish and save tournament data. See README.txt in your project folder.</div>';return}
    const [{data:t,error:te},{data:m,error:me}] = await Promise.all([
      db.from("teams").select("*").order("created_at",{ascending:true}),
      db.from("matches").select("*").order("match_date",{ascending:true,nullsFirst:false})
    ]);
    if(te||me){toast("Could not load data. Check your Supabase setup.");console.error(te||me);return}
    teams=t||[];matches=m||[];render();
  }
  function setOwner(on){
    $("ownerTools").classList.toggle("hidden",!on);
    $("loginOpen").classList.toggle("hidden",on);
    $("logoutBtn").classList.toggle("hidden",!on);
  }
  async function refreshAuth(){
    if(!db)return;
    const {data}=await db.auth.getSession(); currentUser=data.session?.user||null; setOwner(!!currentUser);
  }
  $("loginOpen").addEventListener("click",()=>{if(!db){toast("Set up Supabase first. See README.txt.");return}$("loginDialog").showModal()});
  $("loginClose").addEventListener("click",()=>$("loginDialog").close());
  $("loginForm").addEventListener("submit",async e=>{
    e.preventDefault();$("loginMessage").textContent="";
    const {error}=await db.auth.signInWithPassword({email:$("loginEmail").value,password:$("loginPassword").value});
    if(error){$("loginMessage").textContent=error.message;return}
    $("loginDialog").close();await refreshAuth();toast("Owner signed in.");
  });
  $("logoutBtn").addEventListener("click",async()=>{await db.auth.signOut();await refreshAuth();toast("Signed out.")});
  $("teamForm").addEventListener("submit",async e=>{
    e.preventDefault();if(!db||!currentUser)return;
    const name=$("teamName").value.trim(),logo_url=$("teamLogo").value.trim()||null;
    const {error}=await db.from("teams").insert({name,logo_url});
    if(error){toast(error.message);return}e.target.reset();await load();toast("Team added.");
  });
  $("matchForm").addEventListener("submit",async e=>{
    e.preventDefault();if(!db||!currentUser)return;
    const team1_id=$("teamOne").value,team2_id=$("teamTwo").value;
    if(!team1_id||!team2_id||team1_id===team2_id){toast("Choose two different teams.");return}
    const date=$("matchDate").value;
    const {error}=await db.from("matches").insert({team1_id,team2_id,match_date:date?new Date(date).toISOString():null,stage:$("matchStage").value.trim()||"MATCH",status:"scheduled"});
    if(error){toast(error.message);return}e.target.reset();await load();toast("Match created.");
  });
  $("scoreForm").addEventListener("submit",async e=>{
    e.preventDefault();if(!db||!currentUser)return;
    const {error}=await db.from("matches").update({score1:Number($("scoreOne").value),score2:Number($("scoreTwo").value),status:"completed"}).eq("id",$("scoreMatch").value);
    if(error){toast(error.message);return}await load();toast("Result saved.");
  });
  $("removeTeamBtn").addEventListener("click",async()=>{
    if(!currentUser||!$("removeTeam").value)return;
    if(!confirm("Remove this team and its matches?"))return;
    const {error}=await db.from("teams").delete().eq("id",$("removeTeam").value);
    if(error){toast(error.message);return}await load();toast("Team removed.");
  });
  $("removeMatchBtn").addEventListener("click",async()=>{
    if(!currentUser||!$("removeMatch").value)return;
    if(!confirm("Remove this match?"))return;
    const {error}=await db.from("matches").delete().eq("id",$("removeMatch").value);
    if(error){toast(error.message);return}await load();toast("Match removed.");
  });
  if(db){
    db.auth.onAuthStateChange(()=>refreshAuth());
    refreshAuth().then(load);
    db.channel("tournament-live").on("postgres_changes",{event:"*",schema:"public",table:"teams"},load).on("postgres_changes",{event:"*",schema:"public",table:"matches"},load).subscribe();
  }else{setOwner(false);load()}
})();
