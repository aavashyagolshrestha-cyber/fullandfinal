(() => {
const q = s => document.querySelector(s);
const qa = s => Array.from(document.querySelectorAll(s));

const storageKey = "homepageDataV1";
const themeKey = "homepageThemeV1";
let data = null;
let arrangeMode = false;
let currentFolderId = null;

const seed = {
  version: 1,
  folders: [
    { id: id(), name: "Google", bookmarks: [
      { id: id(), title: "Google Keep", url: "https://keep.google.com/" },
      { id: id(), title: "Photos - Google Photos", url: "https://photos.google.com/?pli=1" },
      { id: id(), title: "Google Messages", url: "https://messages.google.com/web/conversations" }
    ]},
    { id: id(), name: "Mail", bookmarks: [
      { id: id(), title: "Outlook", url: "https://outlook.live.com/mail/" },
      { id: id(), title: "Gmail", url: "https://mail.google.com/mail/u/0/#inbox" },
      { id: id(), title: "My Bupa", url: "https://my.bupa.com.au/" }
    ]},
    { id: id(), name: "Media", bookmarks: [
      { id: id(), title: "Netflix", url: "https://www.netflix.com/browse" },
      { id: id(), title: "YouTube", url: "https://www.youtube.com/" }
    ]},
    { id: id(), name: "Southern Cross", bookmarks: [
      { id: id(), title: "Blackboard Learn", url: "https://learn.scu.edu.au/?new_loc=%2Fultra%2Finstitution-page" },
      { id: id(), title: "Sonia - Education", url: "https://sonia.scu.edu.au/SoniaOnline/School.aspx?Schoolld=13" },
      { id: id(), title: "NAATI", url: "https://my.naati.com.au/" }
    ]},
    { id: id(), name: "Social", bookmarks: [
      { id: id(), title: "Facebook", url: "https://www.facebook.com/" },
      { id: id(), title: "Instagram", url: "https://www.instagram.com/" },
      { id: id(), title: "LinkedIn", url: "https://www.linkedin.com/feed/" }
    ]},
    { id: id(), name: "Shopping", bookmarks: [
      { id: id(), title: "Amazon", url: "https://www.amazon.com.au/ref=nav_logo" },
      { id: id(), title: "JB Hi-Fi", url: "https://www.jbhifi.com.au/" },
      { id: id(), title: "Unidays", url: "https://www.myunidays.com/AU/en-AU" },
      { id: id(), title: "Shop App", url: "https://shop.app/" }
    ]}
  ]
};

function id(){ return Math.random().toString(36).slice(2) + Date.now().toString(36) }

function load(){ try{ data = JSON.parse(localStorage.getItem(storageKey)) }catch{} if(!data || !data.folders) data = seed; }
function save(){ localStorage.setItem(storageKey, JSON.stringify(data)) }

function favicon(url){
  try{
    const u = new URL(url);
    return "https://www.google.com/s2/favicons?domain=" + u.hostname + "&sz=128";
  }catch(e){
    return "assets/favicon.svg";
  }
}

function render(){
  const wrap = q("#folders");
  wrap.innerHTML = "";
  data.folders.forEach((f) => {
    const card = document.createElement("div");
    card.className = "card transparent";
    card.dataset.id = f.id;
    const h = document.createElement("div");
    h.className = "title";
    const t = document.createElement("div");
    t.textContent = f.name;
    const c = document.createElement("div");
    c.className = "count";
    c.textContent = f.bookmarks.length + "";
    h.appendChild(t); h.appendChild(c);
    const thumbs = document.createElement("div");
    thumbs.className = "thumbs";
    f.bookmarks.slice(0,6).forEach(b=>{
      const img = document.createElement("img");
      img.loading = "lazy";
      img.src = favicon(b.url);
      img.alt = b.title;
      thumbs.appendChild(img);
    });
    card.appendChild(h); card.appendChild(thumbs);

    card.addEventListener("click", () => openFolder(f.id));
    card.addEventListener("contextmenu", (e)=>{ e.preventDefault(); renameFolder(f.id) }); // context/long-press to rename
    wrap.appendChild(card);
  });
}

function renameFolder(fid){
  const f = data.folders.find(x=>x.id===fid);
  openDialog("Rename folder", htmlInput("Name", f.name), (vals)=>{
    f.name = (vals.Name||"").trim() || f.name;
    save(); render();
    if(currentFolderId===fid) q("#modalTitle").textContent = f.name;
  });
}

// Modal handling
function openFolder(fid){
  currentFolderId = fid;
  const f = data.folders.find(x=>x.id===fid);
  q("#modalTitle").textContent = f.name;
  q("#modal").classList.add("show");
  q("#modal").classList.remove("arrange");
  renderFolderTiles(f);
}
function closeModal(){ q("#modal").classList.remove("show","arrange"); currentFolderId=null; }
q("#modal").addEventListener("click",(e)=>{ if(e.target===q("#modal")) closeModal(); });

function renderFolderTiles(f){
  const box = q("#modalContent");
  box.innerHTML = "";
  f.bookmarks.forEach((b, idx)=>{
    const tile = document.createElement("div");
    tile.className = "tile";
    const img = document.createElement("img");
    img.className = "ico"; img.src = favicon(b.url); img.alt = b.title;
    const name = document.createElement("div");
    name.className = "name"; name.textContent = b.title;
    tile.append(img, name);
    tile.addEventListener("click", () => { if(!q("#modal").classList.contains("arrange")) window.open(b.url, "_blank"); });

    const controls = document.createElement("div");
    controls.className = "controls hidden";
    const up = document.createElement("button"); up.textContent="↑";
    const dn = document.createElement("button"); dn.textContent="↓";
    const ed = document.createElement("button"); ed.textContent="✎";
    const del = document.createElement("button"); del.textContent="🗑";
    up.onclick = (e)=>{ e.stopPropagation(); moveBookmark(f.id, idx, -1) };
    dn.onclick = (e)=>{ e.stopPropagation(); moveBookmark(f.id, idx,  1) };
    ed.onclick = (e)=>{ e.stopPropagation(); editBookmark(f.id, idx) };
    del.onclick = (e)=>{ e.stopPropagation(); deleteBookmark(f.id, idx) };
    controls.append(up,dn,ed,del);
    tile.appendChild(controls);
    box.appendChild(tile);
  });
  updateArrangeUI();
}
function updateArrangeUI(){
  const inArrange = q("#modal").classList.contains("arrange");
  qa(".tile .controls").forEach(c => c.classList.toggle("hidden", !inArrange));
}

q("#modalAdd").addEventListener("click", ()=>{
  if(!currentFolderId) return;
  openDialog("Add bookmark", htmlInputs([["Title",""],["URL",""]]), (vals)=>{
    const f = data.folders.find(x=>x.id===currentFolderId);
    f.bookmarks.push({ id:id(), title: (vals.Title||"New Bookmark").trim(), url: (vals.URL||"https://").trim() });
    save(); renderFolderTiles(f); render();
  });
});
q("#modalArrange").addEventListener("click", ()=>{
  if(!currentFolderId) return;
  q("#modal").classList.toggle("arrange");
  const f = data.folders.find(x=>x.id===currentFolderId);
  renderFolderTiles(f);
});
q("#modalRename").addEventListener("click", ()=>{
  if(!currentFolderId) return;
  renameFolder(currentFolderId);
});

function moveBookmark(fid, idx, dir){
  const f = data.folders.find(x=>x.id===fid);
  const j = idx+dir;
  if(j<0 || j>=f.bookmarks.length) return;
  const [x] = f.bookmarks.splice(idx,1);
  f.bookmarks.splice(j,0,x);
  save(); renderFolderTiles(f);
}
function editBookmark(fid, idx){
  const f = data.folders.find(x=>x.id===fid);
  const b = f.bookmarks[idx];
  openDialog("Edit bookmark", htmlInputs([["Title", b.title],["URL", b.url]]), (vals)=>{
    b.title = (vals.Title||b.title).trim();
    b.url   = (vals.URL||b.url).trim();
    save(); renderFolderTiles(f); render();
  });
}
function deleteBookmark(fid, idx){
  const f = data.folders.find(x=>x.id===fid);
  f.bookmarks.splice(idx,1);
  save(); renderFolderTiles(f); render();
}

// Dialogs
function openDialog(title, bodyHTML, onok){
  const d = q("#dialog");
  q("#dialogTitle").textContent = title;
  q("#dialogBody").innerHTML = bodyHTML;
  const cancel = q("#dialogCancel");
  const ok = q("#dialogOk");
  const close = ()=>{ d.classList.remove("show"); cancel.onclick=null; ok.onclick=null; };
  cancel.onclick = close;
  ok.onclick = ()=>{
    const inputs = qa("#dialogBody input, #dialogBody select");
    const vals = Object.fromEntries(inputs.map(i=>[i.name, i.value]));
    close(); if(onok) onok(vals);
  };
  d.classList.add("show");
}
function htmlInput(label, val=""){
  return `<label class="row"><span>${label}</span><input name="${label}" value="${escapeHtml(val)}" autocomplete="off"></label>`;
}
function htmlInputs(pairs){ return pairs.map(([l,v])=>htmlInput(l,v)).join("") }
function escapeHtml(s){ return s.replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c])) }

// Theme & manage
function setCSSVars(vars){ Object.entries(vars).forEach(([k,v])=>document.documentElement.style.setProperty(k,v)) }
let currentTheme = null;
function loadTheme(){
  let t = null;
  try{ t = JSON.parse(localStorage.getItem(themeKey)) }catch{}
  if(!t) t = {accent:"#ffffff", mode:"gradient", solid:"#0b1020", bgImage:null, a:"#10172a", b:"#0b1020"};
  applyTheme(t);
}
function applyTheme(t){
  setCSSVars({"--accent": t.accent||"#ffffff"});
  if(t.mode==="solid"){
    q("#bg").style.background = t.solid||"#0b1020";
  }else if(t.mode==="image" && t.bgImage){
    q("#bg").style.background = `url(${t.bgImage}) center/cover no-repeat`;
  }else{
    q("#bg").style.background = `linear-gradient(135deg, ${t.a||"#10172a"}, ${t.b||"#0b1020"})`;
  }
  localStorage.setItem(themeKey, JSON.stringify(t));
  currentTheme = t;
}
q("#themeBtn").addEventListener("click", ()=>{
  q("#theme").classList.add("show");
  if(currentTheme){
    q("#accentPick").value = currentTheme.accent||"#ffffff";
    q("#bgMode").value = currentTheme.mode||"gradient";
    q("#solidPick").value = currentTheme.solid||"#0b1020";
    q("#solidRow").style.display = currentTheme.mode==="solid"?"":"none";
    q("#imgRow").style.display = currentTheme.mode==="image"?"":"none";
  }
});
q("#themeClose").addEventListener("click", ()=> q("#theme").classList.remove("show"));
q("#accentPick").addEventListener("input", (e)=>{ currentTheme.accent = e.target.value; applyTheme(currentTheme) });
q("#bgMode").addEventListener("change", (e)=>{
  currentTheme.mode = e.target.value;
  q("#solidRow").style.display = currentTheme.mode==="solid"?"":"none";
  q("#imgRow").style.display = currentTheme.mode==="image"?"":"none";
  applyTheme(currentTheme);
});
q("#solidPick").addEventListener("input", (e)=>{ currentTheme.solid = e.target.value; applyTheme(currentTheme) });
q("#bgFile").addEventListener("change", (e)=>{
  const file = e.target.files?.[0]; if(!file) return;
  const fr = new FileReader();
  fr.onload = ()=>{ currentTheme.bgImage = fr.result; applyTheme(currentTheme) };
  fr.readAsDataURL(file);
});
qa(".preset").forEach(p=>{
  p.style.background = `linear-gradient(135deg, ${p.dataset.a}, ${p.dataset.b})`;
  p.addEventListener("click", ()=>{
    currentTheme.mode = "gradient"; currentTheme.a = p.dataset.a; currentTheme.b = p.dataset.b; applyTheme(currentTheme);
  });
});

// Manage buttons inside theme dialog
q("#addFolderBtn2").addEventListener("click", ()=>{
  openDialog("Add folder", htmlInput("Name",""), (vals)=>{
    data.folders.push({ id:id(), name: (vals.Name||"New Folder").trim(), bookmarks: [] });
    save(); render();
  });
});
q("#addBookmarkBtn2").addEventListener("click", ()=>{
  const opts = data.folders.map(f=>`<option value="${f.id}">${escapeHtml(f.name)}</option>`).join("");
  openDialog("Add bookmark", `${htmlInputs([["Title",""],["URL",""]])}<label class="row"><span>Folder</span><select name="Folder">${opts}</select></label>`, (vals)=>{
    const fid = vals.Folder;
    const f = data.folders.find(x=>x.id===fid) || data.folders[0];
    f.bookmarks.push({ id:id(), title: (vals.Title||"New Bookmark").trim(), url: (vals.URL||"https://").trim() });
    save(); render();
  });
});
q("#arrangeBtn2").addEventListener("click", ()=>{ arrangeMode = !arrangeMode; render() });
q("#backupBtn2").addEventListener("click", ()=>{
  const blob = new Blob([JSON.stringify(data)], {type:"application/json"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "homepage-backup.json"; a.click(); URL.revokeObjectURL(url);
});
q("#restoreBtn2").addEventListener("click", ()=>{
  const inp = document.createElement("input");
  inp.type="file"; inp.accept="application/json";
  inp.onchange = ()=>{
    const file = inp.files?.[0]; if(!file) return;
    const fr = new FileReader();
    fr.onload = ()=>{
      try{
        const obj = JSON.parse(fr.result);
        if(obj && obj.folders) { data = obj; save(); render(); }
      }catch(e){}
    };
    fr.readAsText(file);
  };
  inp.click();
});

if("serviceWorker" in navigator){ navigator.serviceWorker.register("./sw.js?v=3").catch(()=>{}) }

load(); loadTheme(); render();
})();