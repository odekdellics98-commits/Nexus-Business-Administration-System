const storeKey = "nexusBusinessModules";
let records = JSON.parse(localStorage.getItem(storeKey) || "{}");
let activeModule = "suppliers";

function saveStore(){
 localStorage.setItem(storeKey,JSON.stringify(records));
}

function getRecords(key){
 if(!Array.isArray(records[key])) records[key]=[];
 return records[key];
}

function escapeHTML(value){
 return String(value ?? "").replace(/[&<>"']/g,c=>({
 "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
 })[c]);
}

function openModule(key){
 activeModule=key;
 const module=modules[key];
 document.querySelectorAll(".nav-item").forEach(el=>{
  el.classList.toggle("active",el.dataset.module===key);
 });
 document.getElementById("moduleTitle").textContent=module.title;
 document.getElementById("moduleDescription").textContent=module.description;
 document.getElementById("moduleIcon").textContent=module.icon;
 document.getElementById("moduleContent").innerHTML="";

 if(key==="audit"){renderAudit();return;}
 if(key==="backup"){renderBackup();return;}

 renderModuleForm();
 renderRecords();
}

function renderModuleForm(){
 const module=modules[activeModule];
 const container=document.getElementById("moduleContent");
 const form=document.createElement("form");
 form.className="form-card";
 form.id="recordForm";

 let fields=module.fields.map((field,i)=>`
 <label>${escapeHTML(field)}
 <input name="${module.keys[i]}" placeholder="Enter ${escapeHTML(field)}" required>
 </label>`).join("");

 form.innerHTML=`
 <h3>Add New Record</h3>
 <div class="form-grid">${fields}</div>
 <button class="primary" type="submit">Save Record</button>
 `;
 container.appendChild(form);

 form.addEventListener("submit",event=>{
  event.preventDefault();
  const data=Object.fromEntries(new FormData(form).entries());
  data.id=crypto.randomUUID();
  data.createdAt=new Date().toISOString();
  getRecords(activeModule).push(data);
  records.audit=getRecords("audit");
  records.audit.push({
   action:"Created "+module.title+" record",
   date:new Date().toISOString()
  });
  saveStore();
  form.reset();
  renderRecords();
  updateStats();
 });
}

function renderRecords(){
 const module=modules[activeModule];
 const container=document.getElementById("moduleContent");
 let old=document.getElementById("recordsCard");
 if(old)old.remove();

 const card=document.createElement("section");
 card.className="table-card";
 card.id="recordsCard";
 card.innerHTML=`
 <div class="table-heading">
 <h3>Records</h3>
 <input id="recordSearch" placeholder="Search records...">
 </div>
 <div class="table-wrap">
 <table><thead><tr>
 ${module.fields.map(f=>`<th>${escapeHTML(f)}</th>`).join("")}
 <th>Action</th></tr></thead>
 <tbody id="recordsBody"></tbody></table>
 </div>`;
 container.appendChild(card);

 document.getElementById("recordSearch").addEventListener("input",renderRows);
 renderRows();
}

function renderRows(){
 const module=modules[activeModule];
 const query=document.getElementById("recordSearch").value.toLowerCase();
 const body=document.getElementById("recordsBody");
 const data=getRecords(activeModule).filter(record=>
  Object.values(record).some(v=>String(v).toLowerCase().includes(query))
 );
 body.innerHTML=data.map(record=>`
 <tr>
 ${module.keys.map(key=>`<td>${escapeHTML(record[key])}</td>`).join("")}
 <td><button class="danger" onclick="deleteRecord('${record.id}')">Delete</button></td>
 </tr>`).join("") || `<tr><td colspan="${module.fields.length+1}">No records found.</td></tr>`;
}

function deleteRecord(id){
 if(!confirm("Delete this record?"))return;
 records[activeModule]=getRecords(activeModule).filter(r=>r.id!==id);
 getRecords("audit").push({
  action:"Deleted a "+modules[activeModule].title+" record",
  date:new Date().toISOString()
 });
 saveStore();
 renderRows();
 updateStats();
}

function updateStats(){
 document.getElementById("totalRecords").textContent=
 Object.keys(modules).filter(k=>!["audit","backup"].includes(k))
 .reduce((sum,k)=>sum+getRecords(k).length,0);
 document.getElementById("totalSuppliers").textContent=getRecords("suppliers").length;
 document.getElementById("totalEmployees").textContent=getRecords("employees").length;
 document.getElementById("totalInvoices").textContent=getRecords("invoicing").length;
}

function renderAudit(){
 const container=document.getElementById("moduleContent");
 const logs=getRecords("audit").slice().reverse();
 container.innerHTML=`
 <section class="table-card"><h3>System Activity History</h3>
 <div class="table-wrap"><table><thead><tr><th>Activity</th><th>Date</th></tr></thead>
 <tbody>${logs.map(log=>`<tr><td>${escapeHTML(log.action)}</td>
 <td>${escapeHTML(new Date(log.date).toLocaleString())}</td></tr>`).join("") ||
 "<tr><td colspan='2'>No activity recorded yet.</td></tr>"}</tbody>
 </table></div></section>`;
}

function renderBackup(){
 const container=document.getElementById("moduleContent");
 container.innerHTML=`
 <section class="form-card">
 <h3>Backup & Recovery</h3>
 <p>Export or restore the records stored by this module centre.</p>
 <button class="primary" id="exportBackup">Export Backup</button>
 <label class="file-label">Restore from JSON backup
 <input type="file" id="restoreBackup" accept=".json,application/json">
 </label>
 <p class="notice">This is a browser data export, not a PostgreSQL database backup.</p>
 </section>`;

 document.getElementById("exportBackup").onclick=()=>{
  const blob=new Blob([JSON.stringify(records,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);
  const a=document.createElement("a");
  a.href=url;
  a.download="NEXUS-Module-Backup-"+new Date().toISOString().slice(0,10)+".json";
  a.click();
  URL.revokeObjectURL(url);
 };

 document.getElementById("restoreBackup").onchange=async event=>{
  const file=event.target.files[0];
  if(!file)return;
  try{
   const imported=JSON.parse(await file.text());
   if(!imported || typeof imported!=="object" || Array.isArray(imported))
    throw new Error("Invalid backup format.");
   if(!confirm("Restore this backup? Current module-centre records will be replaced."))return;
   records=imported;
   saveStore();
   updateStats();
   alert("Module-centre backup restored.");
   openModule("backup");
  }catch(error){alert("Restore failed: "+error.message);}
 };
}

document.addEventListener("DOMContentLoaded",()=>{
 document.querySelectorAll(".nav-item").forEach(el=>{
  el.addEventListener("click",()=>openModule(el.dataset.module));
 });
 updateStats();
 const requestedModule = new URLSearchParams(window.location.search).get("module");
openModule(modules[requestedModule] ? requestedModule : "suppliers");
});
