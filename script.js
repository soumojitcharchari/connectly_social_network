const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const toast = (message) => {
  const el = $('#toast'); if (!el) return;
  el.textContent = message; el.classList.add('show');
  clearTimeout(window.__toastTimer); window.__toastTimer = setTimeout(()=>el.classList.remove('show'),2300);
};
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const defaults = ['Nisha Roy','Dev Gupta','Ananya Paul'];
const pending = () => read('connectlyPending', defaults);
const friends = () => read('connectlyFriends', []);
function updateCounts(){
  const count = pending().length;
  $$('#requestCount').forEach(el=>el.textContent=count);
  if($('#pendingTotal')) $('#pendingTotal').textContent=count;
  if($('#requestPageCount')) $('#requestPageCount').textContent=count;
  if($('#friendTotal')) $('#friendTotal').textContent=128+friends().length;
  if($('#connectedCount')) $('#connectedCount').textContent=128+friends().length;
  if($('#profileFriends')) $('#profileFriends').textContent=128+friends().length;
}
function refreshRequests(){
  const list=$('#requestList'); if(!list) return;
  const names=pending();
  $$('.request-card',list).forEach(card=>{if(!names.includes(card.dataset.request)) card.remove();});
  $('#emptyRequests').hidden=names.length!==0;
  updateCounts();
}
function accept(name){
  const p=pending().filter(n=>n!==name); write('connectlyPending',p);
  const f=friends(); if(!f.includes(name)) f.push(name); write('connectlyFriends',f);
  const card=$(`[data-request="${CSS.escape(name)}"]`); if(card) card.remove();
  refreshRequests(); toast(`${name} is now your friend!`);
}
function decline(name){
  write('connectlyPending',pending().filter(n=>n!==name));
  const card=$(`[data-request="${CSS.escape(name)}"]`); if(card) card.remove();
  refreshRequests(); toast(`Request from ${name} declined.`);
}
function addFriend(name, button){
  const sent=read('connectlySent',[]);
  if(sent.includes(name)){toast(`Request already sent to ${name}.`);return;}
  sent.push(name);write('connectlySent',sent);
  button.classList.add('sent');button.textContent='✓ Request sent';toast(`Friend request sent to ${name}.`);
}
$$('[data-accept]').forEach(b=>b.addEventListener('click',()=>accept(b.dataset.accept)));
$$('[data-decline]').forEach(b=>b.addEventListener('click',()=>decline(b.dataset.decline)));
$$('[data-person]').forEach(b=>{
  const sent=read('connectlySent',[]);
  if(sent.includes(b.dataset.person)){b.classList.add('sent');b.textContent='✓ Request sent';}
  b.addEventListener('click',()=>addFriend(b.dataset.person,b));
});
updateCounts(); refreshRequests();

// Discover filters and live search
const grid=$('#discoverGrid');
if(grid){
  const cards=$$('.person-card',grid);let mode='all';
  function filterPeople(){
    const q=($('#peopleSearch').value||'').toLowerCase();
    const interest=$('#interestFilter').value;
    let shown=0;
    cards.forEach(card=>{
      const matchesText=(card.dataset.name+' '+card.dataset.interest).toLowerCase().includes(q);
      const matchesInterest=interest==='all'||card.dataset.interest.toLowerCase().includes(interest.toLowerCase());
      const matchesMode=mode==='all'||(mode==='mutual'&&card.dataset.mutual==='yes')||(mode==='online'&&card.dataset.online==='yes');
      const visible=matchesText&&matchesInterest&&matchesMode;card.hidden=!visible;if(visible)shown++;
    });
    $('#resultCount').textContent=`${shown} ${shown===1?'person':'people'} to discover`;
  }
  $('#peopleSearch').addEventListener('input',filterPeople);
  $('#interestFilter').addEventListener('change',filterPeople);
  $$('.filter-chip').forEach(btn=>btn.addEventListener('click',()=>{$$('.filter-chip').forEach(b=>b.classList.remove('selected'));btn.classList.add('selected');mode=btn.dataset.filter;filterPeople();}));
}
// Global search opens Discover with the entered search term
$$('#globalSearch').forEach(input=>input.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&input.value.trim()){
    const target=new URL('discover.html',location.href);target.searchParams.set('q',input.value.trim());location.href=target.href;
  }
}));
if($('#peopleSearch')){
  const q=new URLSearchParams(location.search).get('q');if(q){$('#peopleSearch').value=q;$('#peopleSearch').dispatchEvent(new Event('input'));}
}
// Profile edit modal
const modal=$('#profileModal');
function openModal(){if(modal)modal.hidden=false;}
function closeModal(){if(modal)modal.hidden=true;}
$('#editProfile')?.addEventListener('click',openModal);$('#editProfile2')?.addEventListener('click',openModal);$('#closeModal')?.addEventListener('click',closeModal);
modal?.addEventListener('click',e=>{if(e.target===modal)closeModal();});
$('#profileForm')?.addEventListener('submit',e=>{
  e.preventDefault();const data=Object.fromEntries(new FormData(e.target).entries());
  $('#displayName').textContent=data.name;$('#displayBio').textContent=data.bio;$('#displayLocation').textContent=data.location;$('#displayEducation').textContent=data.education;$('#displayEmail').textContent=data.email;
  const initials=data.name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  $$('.profile-avatar,.mini-avatar,.profile-mini .avatar').forEach(el=>el.textContent=initials);
  $$('.profile-mini strong').forEach(el=>el.textContent=data.name);
  write('connectlyProfile',data);closeModal();toast('Your profile has been updated.');
});
const savedProfile=read('connectlyProfile',null);
if(savedProfile&&$('#displayName')){
  $('#displayName').textContent=savedProfile.name;$('#displayBio').textContent=savedProfile.bio;$('#displayLocation').textContent=savedProfile.location;$('#displayEducation').textContent=savedProfile.education;$('#displayEmail').textContent=savedProfile.email;
  const form=$('#profileForm');Object.entries(savedProfile).forEach(([k,v])=>{if(form.elements[k])form.elements[k].value=v;});
  const initials=savedProfile.name.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase();
  $$('.profile-avatar,.mini-avatar,.profile-mini .avatar').forEach(el=>el.textContent=initials);
  $$('.profile-mini strong').forEach(el=>el.textContent=savedProfile.name);
}
