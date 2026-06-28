(function(){const a=document.createElement("link").relList;if(a&&a.supports&&a.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))r(o);new MutationObserver(o=>{for(const i of o)if(i.type==="childList")for(const c of i.addedNodes)c.tagName==="LINK"&&c.rel==="modulepreload"&&r(c)}).observe(document,{childList:!0,subtree:!0});function n(o){const i={};return o.integrity&&(i.integrity=o.integrity),o.referrerPolicy&&(i.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?i.credentials="include":o.crossOrigin==="anonymous"?i.credentials="omit":i.credentials="same-origin",i}function r(o){if(o.ep)return;o.ep=!0;const i=n(o);fetch(o.href,i)}})();const F="4422",q=600*1e3,$=["Diary","Ideas","School Work","Goals","Random Splurge"],M=[...$,"To Do","Calendar","Search"],j=["English","Maths","Science","HASS","Technologies","PE","Other"],u={unlocked:"neoDeskUnlocked",entries:"neoDeskEntries",todos:"neoDeskTodos",lastActivity:"neoDeskLastActivity"},E=document.querySelector("#app"),t={unlocked:localStorage.getItem(u.unlocked)==="true",activeSection:"Diary",activeSubject:"English",selectedEntryId:"",todoFilter:"All",selectedDate:g(),monthDate:new Date,search:{query:"",date:""},notesDrawerOpen:!1,dirty:!1,toast:""};Date.now()-Number(localStorage.getItem(u.lastActivity)||0)>q&&(t.unlocked=!1,localStorage.setItem(u.unlocked,"false"));function s(e=""){return String(e).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;")}function I(e,a){try{return JSON.parse(localStorage.getItem(e))||a}catch{return a}}function A(e,a){localStorage.setItem(e,JSON.stringify(a))}function p(){return I(u.entries,[]).sort((e,a)=>a.createdTimestamp-e.createdTimestamp)}function T(e){A(u.entries,e.sort((a,n)=>n.createdTimestamp-a.createdTimestamp))}function h(){return I(u.todos,[]).sort((e,a)=>a.createdTimestamp-e.createdTimestamp)}function S(e){A(u.todos,e.sort((a,n)=>n.createdTimestamp-a.createdTimestamp))}function N(){return`${Date.now()}-${Math.random().toString(16).slice(2)}`}function g(e=new Date){const a=e.getFullYear(),n=String(e.getMonth()+1).padStart(2,"0"),r=String(e.getDate()).padStart(2,"0");return`${a}-${n}-${r}`}function k(e){return e?new Date(`${e}T00:00:00`).toLocaleDateString([],{weekday:"short",month:"short",day:"numeric",year:"numeric"}):""}function W(){const e=new Date;return{createdDate:g(e),createdTime:e.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),createdTimestamp:e.getTime()}}function O(){t.unlocked&&localStorage.setItem(u.lastActivity,String(Date.now()))}function v(e){t.toast=e,l(),window.setTimeout(()=>{t.toast="",l()},2200)}function P(e="Locked"){t.unlocked=!1,t.selectedEntryId="",localStorage.setItem(u.unlocked,"false"),l(),e&&v(e)}function R(){t.unlocked=!0,localStorage.setItem(u.unlocked,"true"),O(),l(),v("Unlocked")}function L(){if(!t.dirty)return!0;const e=window.confirm("You have an unsaved note. Leave this section without saving?");return e&&(t.dirty=!1),e}function x(){const e=p();return t.activeSection==="School Work"?e.filter(a=>a.section==="School Work"&&a.subject===t.activeSubject):e.filter(a=>a.section===t.activeSection)}function Y(){return p().find(e=>e.id===t.selectedEntryId)}function l(){E.innerHTML=t.unlocked?J():H(),t.toast&&E.insertAdjacentHTML("beforeend",`<div class="toast">${s(t.toast)}</div>`),te()}function H(){return`
    <main class="lock-screen">
      <section class="lock-card">
        <div class="lock-mark">N</div>
        <p class="eyebrow">Private local desk</p>
        <h1>Neo Desk</h1>
        <p class="lock-subtitle">Enter your 4-digit PIN to open your notes, tasks, goals, and school work.</p>
        <form class="pin-form" id="pin-form">
          <input autofocus inputmode="numeric" maxlength="4" placeholder="PIN" type="password" id="pin-input" aria-label="PIN" />
          <button type="submit">Unlock</button>
        </form>
        <p class="form-error" id="pin-error" hidden>Incorrect PIN.</p>
        <p class="privacy-note">Simple local privacy lock only. Your saved data stays in this browser.</p>
      </section>
    </main>
  `}function J(){const e=p(),n=h().filter(o=>!o.completed).length,r=o=>e.filter(i=>i.section===o).length;return`
    <div class="app-shell">
      <aside class="sidebar">
        <div class="sidebar-top">
          <div class="app-logo">N</div>
          <div>
            <h1>Neo Desk</h1>
            <p>Private local workspace</p>
          </div>
        </div>
        <nav class="side-nav" aria-label="Neo Desk sections">
          ${M.map(o=>`
            <button type="button" class="${t.activeSection===o?"active":""}" data-section="${s(o)}">
              <span>${s(o)}</span>
              ${o==="To Do"&&n>0?`<small>${n}</small>`:""}
              ${$.includes(o)&&r(o)>0?`<small>${r(o)}</small>`:""}
            </button>
          `).join("")}
        </nav>
        <button type="button" class="lock-button" id="lock-button">Lock</button>
      </aside>
      <main class="workspace">
        <header class="workspace-header">
          <div>
            <h1>${s(t.activeSection)}</h1>
            <p class="workspace-subtitle">${U()}</p>
          </div>
        </header>
        ${G()}
      </main>
    </div>
  `}function U(){return t.activeSection==="Diary"?"Daily writing and personal notes.":t.activeSection==="Ideas"?"Ideas you want to remember.":t.activeSection==="School Work"?"School notes sorted by subject.":t.activeSection==="Goals"?"Goals and things you want to work toward.":t.activeSection==="Random Splurge"?"Private brain dump space.":t.activeSection==="To Do"?"Tasks you need to remember.":t.activeSection==="Calendar"?"Find notes by the day you saved them.":t.activeSection==="Search"?"Search across saved notes.":""}function G(){return $.includes(t.activeSection)?V():t.activeSection==="To Do"?Q():t.activeSection==="Calendar"?X():t.activeSection==="Search"?ee():""}function V(){const e=x(),a=Y();return`
    <section class="entry-workspace focus-workspace">
      ${t.activeSection==="School Work"?`
        <div class="subject-tabs">
          ${j.map(n=>`
            <button type="button" class="${t.activeSubject===n?"active":""}" data-subject="${s(n)}">${s(n)}</button>
          `).join("")}
        </div>
      `:""}
      <div class="focus-editor">
        <section class="write-panel focus-write">
          <div class="panel-heading writing-heading">
            <div>
              <h2>${t.activeSection==="Random Splurge"?"Private text dump":"New entry"}</h2>
              <p>This saves into ${s(t.activeSection)}. Nothing saves until you press Save.</p>
            </div>
            <button type="button" class="quiet-button drawer-button" id="open-notes">
              Open saved notes
              <span>${e.length}</span>
            </button>
          </div>
          ${B()}
        </section>
      </div>
      ${t.notesDrawerOpen?K(e,a):""}
    </section>
  `}function K(e,a){return`
    <div class="drawer-backdrop" id="drawer-backdrop"></div>
    <aside class="notes-drawer" aria-label="Saved notes drawer">
      <div class="drawer-top">
        <div>
          <span class="drawer-kicker">${s(t.activeSection)}</span>
          <h2>Saved notes</h2>
          <p>${e.length} item${e.length===1?"":"s"} saved here.</p>
        </div>
        <button type="button" class="quiet-button drawer-close" id="close-notes">Close</button>
      </div>
      <div class="drawer-content">
        <section class="drawer-list">
          ${_(e)}
        </section>
        ${z(a)}
      </div>
    </aside>
  `}function B(){return`
    <form class="entry-form" id="entry-form">
      <label>Title <input id="entry-title" placeholder="Entry title" /></label>
      ${t.activeSection==="School Work"?`
        <label>
          Subject
          <select id="entry-subject">
            ${j.map(e=>`<option ${t.activeSubject===e?"selected":""}>${s(e)}</option>`).join("")}
          </select>
        </label>
      `:""}
      <label>
        Body
        <textarea id="entry-body" placeholder="${t.activeSection==="Random Splurge"?"Dump everything here. No structure needed.":"Write your note here."}"></textarea>
      </label>
      <div class="form-actions">
        <button type="submit">Save</button>
        <button type="button" class="quiet-button" id="clear-entry">Clear</button>
      </div>
    </form>
  `}function _(e){return e.length?`
    <div class="entry-list">
      ${e.map(a=>`
        <article class="entry-card ${t.selectedEntryId===a.id?"selected":""}" data-entry-id="${a.id}">
          <div class="entry-card-top">
            ${a.subject?`<span>${s(a.subject)}</span>`:""}
            ${a.subject?"":`<span>${s(a.section)}</span>`}
          </div>
          <h3>${s(a.title)}</h3>
          <p>${s(a.body.slice(0,130))}${a.body.length>130?"...":""}</p>
          <div class="entry-meta">
            <small>${k(a.createdDate)}</small>
            <small>${s(a.createdTime)}</small>
          </div>
          <button type="button" class="delete-mini" data-delete-entry="${a.id}">Delete</button>
        </article>
      `).join("")}
    </div>
  `:`
      <div class="empty-state">
        <h3>No saved entries yet.</h3>
        <p>Write something and press Save. Nothing auto-saves while typing.</p>
      </div>
    `}function z(e){return e?`
    <aside class="reader-panel">
      <div class="reader-labels">
        <span>${s(e.section)}</span>
        ${e.subject?`<span>${s(e.subject)}</span>`:""}
      </div>
      <h2>${s(e.title)}</h2>
      <p class="reader-date">${k(e.createdDate)} at ${s(e.createdTime)}</p>
      <div class="reader-body">${s(e.body)}</div>
      <p class="locked-note">Locked after saving. Read-only entry.</p>
    </aside>
  `:`
      <aside class="reader-panel empty-reader">
        <h3>Reading view</h3>
        <p>Select a saved entry to read it here. Saved entries are locked from editing.</p>
      </aside>
    `}function Q(){const a=h().filter(n=>t.todoFilter==="Active"?!n.completed:t.todoFilter==="Completed"?n.completed:!0);return`
    <section class="todo-layout">
      <form class="todo-form" id="todo-form">
        <h2>Add task</h2>
        <label>Task title <input id="todo-title" placeholder="What needs doing?" /></label>
        <label>Optional notes <textarea id="todo-notes" placeholder="Extra details"></textarea></label>
        <label>Optional due date <input id="todo-due" type="date" /></label>
        <button type="submit">Add Task</button>
      </form>
      <div class="todo-panel">
        <div class="todo-filter">
          ${["All","Active","Completed"].map(n=>`
            <button type="button" class="${t.todoFilter===n?"active":""}" data-todo-filter="${n}">${n}</button>
          `).join("")}
        </div>
        <div class="todo-list">
          ${a.length?a.map(n=>`
            <article class="todo-card ${n.completed?"completed":""}">
              <label class="todo-check">
                <input type="checkbox" ${n.completed?"checked":""} data-toggle-todo="${n.id}" />
                <span>${s(n.title)}</span>
              </label>
              ${n.notes?`<p>${s(n.notes)}</p>`:""}
              ${n.dueDate?`<small>Due ${s(n.dueDate)}</small>`:""}
              <button type="button" class="delete-mini" data-delete-todo="${n.id}">Delete</button>
            </article>
          `).join(""):`
            <div class="empty-state">
              <h3>No tasks here.</h3>
              <p>Use the form to add a task.</p>
            </div>
          `}
        </div>
      </div>
    </section>
  `}function X(){const e=p(),a=t.monthDate.getMonth(),n=t.monthDate.getFullYear(),r=Z(n,a),o=e.reduce((c,d)=>(c[d.createdDate]=(c[d.createdDate]||0)+1,c),{}),i=e.filter(c=>c.createdDate===t.selectedDate);return`
    <section class="calendar-layout">
      <div class="calendar-card">
        <div class="calendar-top">
          <button type="button" data-month="-1">‹</button>
          <div>
            <span>Month</span>
            <h2>${t.monthDate.toLocaleDateString([],{month:"long",year:"numeric"})}</h2>
          </div>
          <button type="button" data-month="1">›</button>
        </div>
        <div class="calendar-weekdays">
          ${["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(c=>`<span>${c}</span>`).join("")}
        </div>
        <div class="calendar-grid">
          ${r.map((c,d)=>c?`
            <button type="button" class="calendar-day ${t.selectedDate===c.iso?"selected":""} ${o[c.iso]?"has-entry":""}" data-calendar-date="${c.iso}">
              <span>${c.day}</span>
              ${o[c.iso]?`<small>${o[c.iso]} note${o[c.iso]===1?"":"s"}</small>`:"<small></small>"}
            </button>
          `:`<span class="calendar-blank" key="blank-${d}"></span>`).join("")}
        </div>
      </div>
      <div class="date-entries">
        <span class="date-label">Selected date</span>
        <h2>${k(t.selectedDate)}</h2>
        ${i.length?i.map(c=>`
          <button type="button" class="search-result" data-open-entry="${c.id}">
            <strong>${s(c.title)}</strong>
            <span>${s(c.section)}${c.subject?` / ${s(c.subject)}`:""}</span>
            <small>${s(c.createdTime)}</small>
          </button>
        `).join(""):'<p class="muted">No entries saved on this date.</p>'}
      </div>
    </section>
  `}function Z(e,a){const n=new Date(e,a,1),r=new Date(e,a+1,0),o=[];for(let i=0;i<n.getDay();i+=1)o.push(null);for(let i=1;i<=r.getDate();i+=1)o.push({day:i,iso:g(new Date(e,a,i))});return o}function ee(){const e=t.search,a=e.query.toLowerCase().trim(),n=p().filter(r=>{const o=[r.title,r.body,r.section,r.subject].join(" ").toLowerCase();return(!a||o.includes(a))&&(!e.date||r.createdDate===e.date)});return`
    <section class="search-layout">
      <div class="search-controls">
        <label>Search <input id="search-query" value="${s(e.query)}" placeholder="Search title, body, or section..." /></label>
        <div class="form-row">
          <label>Date <input id="search-date" type="date" value="${s(e.date)}" /></label>
        </div>
      </div>
      <div class="search-results">
        <h2>${n.length} result${n.length===1?"":"s"}</h2>
        ${n.length?n.map(r=>`
          <button type="button" class="search-result" data-open-entry="${r.id}">
            <strong>${s(r.title)}</strong>
            <span>${s(r.section)}${r.subject?` / ${s(r.subject)}`:""}</span>
            <small>${s(r.createdDate)} at ${s(r.createdTime)}</small>
          </button>
        `).join(""):'<p class="muted">No matching entries found.</p>'}
      </div>
    </section>
  `}function te(){var e,a,n,r,o,i,c;(e=document.querySelector("#pin-form"))==null||e.addEventListener("submit",d=>{d.preventDefault();const m=document.querySelector("#pin-input"),f=document.querySelector("#pin-error");m.value===F?R():(f.hidden=!1,m.value="")}),document.querySelectorAll("[data-section]").forEach(d=>{d.addEventListener("click",()=>{L()&&(t.activeSection=d.dataset.section,t.selectedEntryId="",t.notesDrawerOpen=!1,l())})}),(a=document.querySelector("#lock-button"))==null||a.addEventListener("click",()=>P("Locked")),document.querySelectorAll("[data-subject]").forEach(d=>{d.addEventListener("click",()=>{L()&&(t.activeSubject=d.dataset.subject,t.selectedEntryId="",t.notesDrawerOpen=!1,l())})}),(n=document.querySelector("#open-notes"))==null||n.addEventListener("click",()=>{t.notesDrawerOpen=!0,l()}),(r=document.querySelector("#close-notes"))==null||r.addEventListener("click",()=>{t.notesDrawerOpen=!1,l()}),(o=document.querySelector("#drawer-backdrop"))==null||o.addEventListener("click",()=>{t.notesDrawerOpen=!1,l()}),document.querySelectorAll(".entry-form input, .entry-form textarea, .entry-form select").forEach(d=>{d.addEventListener("input",()=>{t.dirty=!0})}),(i=document.querySelector("#clear-entry"))==null||i.addEventListener("click",()=>{t.dirty=!1,l()}),(c=document.querySelector("#entry-form"))==null||c.addEventListener("submit",d=>{var D;d.preventDefault();const m=document.querySelector("#entry-title").value.trim(),f=document.querySelector("#entry-body").value.trim(),y=t.activeSection,b=y==="School Work"?((D=document.querySelector("#entry-subject"))==null?void 0:D.value)||t.activeSubject:"";if(!m||!f)return v("Add a title and body first.");const w={id:N(),title:m,body:f,section:y,subject:b,...W()},C=[w,...p()];T(C),t.activeSection=y,b&&(t.activeSubject=b),t.selectedEntryId=w.id,t.dirty=!1,l(),v("Saved")}),document.querySelectorAll("[data-entry-id]").forEach(d=>{d.addEventListener("click",()=>{t.selectedEntryId=d.dataset.entryId,t.notesDrawerOpen=!0,l()})}),document.querySelectorAll("[data-delete-entry]").forEach(d=>{d.addEventListener("click",m=>{m.stopPropagation(),window.confirm("Are you sure you want to delete this entry? This cannot be undone.")&&(T(p().filter(f=>f.id!==d.dataset.deleteEntry)),t.selectedEntryId===d.dataset.deleteEntry&&(t.selectedEntryId=""),l(),v("Deleted"))})}),ae(),ne(),oe()}function ae(){var e;(e=document.querySelector("#todo-form"))==null||e.addEventListener("submit",a=>{a.preventDefault();const n=document.querySelector("#todo-title").value.trim(),r=document.querySelector("#todo-notes").value.trim(),o=document.querySelector("#todo-due").value;n&&(S([{id:N(),title:n,notes:r,dueDate:o,completed:!1,createdTimestamp:Date.now()},...h()]),l(),v("Task added"))}),document.querySelectorAll("[data-todo-filter]").forEach(a=>{a.addEventListener("click",()=>{t.todoFilter=a.dataset.todoFilter,l()})}),document.querySelectorAll("[data-toggle-todo]").forEach(a=>{a.addEventListener("change",()=>{S(h().map(n=>n.id===a.dataset.toggleTodo?{...n,completed:a.checked}:n)),l()})}),document.querySelectorAll("[data-delete-todo]").forEach(a=>{a.addEventListener("click",()=>{window.confirm("Are you sure you want to delete this task? This cannot be undone.")&&(S(h().filter(n=>n.id!==a.dataset.deleteTodo)),l(),v("Task deleted"))})})}function ne(){document.querySelectorAll("[data-month]").forEach(e=>{e.addEventListener("click",()=>{const a=t.monthDate.getFullYear(),n=t.monthDate.getMonth();t.monthDate=new Date(a,n+Number(e.dataset.month),1),l()})}),document.querySelectorAll("[data-calendar-date]").forEach(e=>{e.addEventListener("click",()=>{t.selectedDate=e.dataset.calendarDate,l()})}),document.querySelectorAll("[data-open-entry]").forEach(e=>{e.addEventListener("click",()=>{const a=p().find(n=>n.id===e.dataset.openEntry);a&&(t.activeSection=a.section,t.activeSubject=a.subject||t.activeSubject,t.selectedEntryId=a.id,t.notesDrawerOpen=!0,l())})})}function oe(){[["#search-query","query"],["#search-date","date"]].forEach(([a,n])=>{var r;(r=document.querySelector(a))==null||r.addEventListener("input",o=>{t.search[n]=o.target.value,l()})})}window.addEventListener("beforeunload",e=>{t.dirty&&(e.preventDefault(),e.returnValue="")});["keydown","mousedown","mousemove","scroll","touchstart","input","click"].forEach(e=>{window.addEventListener(e,O,{passive:!0})});window.setInterval(()=>{t.unlocked&&Date.now()-Number(localStorage.getItem(u.lastActivity)||0)>q&&P("Locked after 10 minutes of inactivity.")},5e3);l();
