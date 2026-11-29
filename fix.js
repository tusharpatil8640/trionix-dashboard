/* Trionix dashboard fix 29 Nov 2026: blank values until the first real reading; no 'Invalid Date' before first data */
function liveStart(m){if(!liveOn(m))return;LIVEST[m.id]=LIVEST[m.id]||{};if(!LIVEHIST[m.id]){LIVEHIST[m.id]=[];m.tags.forEach(t=>{LIVE[m.id][t.id]=null});LOGBUF[m.id].length=0;liveHistory(m)}}
async function livePoll(m){const st=LIVEST[m.id]||(LIVEST[m.id]={});if(st.busy)return;st.busy=true;
  try{const rows=await sbRpc('gw_latest',{p_gateway:m.gw});const j=(rows||[])[0]||{};
    const row=normRow(m,j),a=apiOf(m),age=row.t?(Date.now()-row.t)/1000:Infinity;st.err=null;st.at=Date.now();st.rec=row.t;
    if(row.t)mergeHist(m,[row]);Object.assign(LIVE[m.id],row.v);
    if(age>a.offlineSec){if(!m.offline){m.offline={min:row.t?Math.max(1,Math.round(age/60)):1,reason:'nodata',detail:row.t?`No data from the gateway since ${dt(new Date(row.t))}.`:'The gateway has not sent any data yet.'};liveAlarm(m,'GW','Machine offline: no data from gateway',`Offline after ${a.offlineSec} s`,'critical',true);render(true)}else if(row.t)m.offline.min=Math.max(1,Math.round(age/60))}
    else{if(m.offline){m.offline=null;liveAlarm(m,'GW',null,null,null,false);render(true)}m.status='running';if(j.link)m.link=j.link;if(j.rssi!=null)m.rssi=j.rssi;
      LOGBUF[m.id].push({t:Math.floor(Date.now()/1000)*1000,v:Object.assign({},LIVE[m.id])});if(LOGBUF[m.id].length>7200)LOGBUF[m.id].shift();
      liveLimits(m)}}
  catch(e){st.err=e.message}finally{st.busy=false}}
