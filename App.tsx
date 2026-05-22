import React, { useState, useEffect } from "react";
import {
  Plus, Search, Calendar, Users, Tag, Settings, CheckCircle2, Circle,
  X, Clock, Paperclip, FolderOpen, Zap, Kanban, ChevronRight,
  Bell, Home, Flag, MoreHorizontal, Loader2, Activity, MessageSquare,
  Shield, Star, ArrowUpRight, Edit2, Trash2, Check, Filter
} from "lucide-react";

// ─── DESIGN TOKENS ───────────────────────────────────────────────────────────
const T = {
  sidebar: "#0D1117", sidebarHover: "#1C2128", sidebarActive: "#21262D",
  sidebarText: "#7D8590", sidebarTextActive: "#E6EDF3", sidebarBorder: "#30363D",
  bg: "#F6F8FA", card: "#FFFFFF", border: "#D0D7DE", borderLight: "#EAEEF2",
  text: "#1F2328", textMuted: "#57606A", textLight: "#8C959F",
  accent: "#0969DA", accentBg: "#DDF4FF", accentBorder: "#54AEFF",
  success: "#1A7F37", successBg: "#DAFBE1", successBorder: "#4AC26B",
  danger: "#CF222E", dangerBg: "#FFEBE9", dangerBorder: "#FF818266",
  warning: "#9A6700", warningBg: "#FFF8C5", warningBorder: "#D4A72C",
  purple: "#8250DF", purpleBg: "#FBEFFF", purpleBorder: "#C297FF",
};

// ─── PRIORITY CONFIG ──────────────────────────────────────────────────────────
const PRI = {
  high:   { label: "High",   color: T.danger,  bg: T.dangerBg,  border: T.dangerBorder  },
  medium: { label: "Medium", color: T.warning, bg: T.warningBg, border: T.warningBorder },
  low:    { label: "Low",    color: T.success, bg: T.successBg, border: T.successBorder },
};

// ─── STATUS CONFIG ────────────────────────────────────────────────────────────
const STATUSES = ["To Do", "In Progress", "Review", "Done"];
const STAT_STYLE = {
  "To Do":       { bg: "#F3F4F6", color: "#374151", border: "#D1D5DB" },
  "In Progress": { bg: T.accentBg, color: T.accent, border: T.accentBorder },
  "Review":      { bg: T.warningBg, color: T.warning, border: T.warningBorder },
  "Done":        { bg: T.successBg, color: T.success, border: T.successBorder },
};

// ─── DATE HELPERS ─────────────────────────────────────────────────────────────
const today = new Date();
const toISO   = (d) => d.toISOString().split("T")[0];
const addDays = (n)  => { const d = new Date(today); d.setDate(d.getDate() + n); return toISO(d); };
const fmtDate = (s)  => s ? new Date(s + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "—";
const isOver  = (s, done) => s && s < toISO(today) && !done;

// ─── SAMPLE DATA ──────────────────────────────────────────────────────────────
const INIT_PROJECTS = [
  { id: "p1", name: "IIT Gandhinagar",  color: T.accent,  status: "Active",  desc: "Incubation & academic collaboration" },
  { id: "p2", name: "Grafillium",       color: T.purple,  status: "Active",  desc: "Product development & investor relations" },
  { id: "p3", name: "Client Onboarding",color: T.success, status: "Active",  desc: "New client setup & documentation" },
];
const INIT_MEMBERS = [
  { id: "m1", name: "Rahul Sharma", email: "rahul@company.com",  role: "User",   initials: "RS", color: T.accent  },
  { id: "m2", name: "Vikas Mehta",  email: "vikas@company.com",  role: "Admin",  initials: "VM", color: T.purple  },
  { id: "m3", name: "Priya Singh",  email: "priya@company.com",  role: "User",   initials: "PS", color: T.success },
  { id: "m4", name: "Arjun Das",    email: "arjun@company.com",  role: "Viewer", initials: "AD", color: T.warning },
];
const INIT_LABELS = [
  { id: "l1", name: "Legal",         color: T.danger  },
  { id: "l2", name: "Accounts",      color: T.warning },
  { id: "l3", name: "Follow-up",     color: T.accent  },
  { id: "l4", name: "Documentation", color: T.purple  },
  { id: "l5", name: "Investor",      color: T.success },
  { id: "l6", name: "Urgent",        color: T.danger  },
  { id: "l7", name: "Client",        color: "#1D6FA4" },
  { id: "l8", name: "Vendor",        color: "#5C5F66" },
];
const INIT_TASKS = [
  { id:"t1", title:"Submit Grafillium incubation agreement", desc:"Finalize and submit to IIT Gandhinagar office",     project:"p1", assignee:"m1", priority:"high",   labels:["l1"],      status:"To Do",       deadline:addDays(0),  done:false },
  { id:"t2", title:"Review Q3 investor pitch deck",           desc:"Add feedback comments before board meeting",        project:"p2", assignee:"m2", priority:"high",   labels:["l5"],      status:"In Progress", deadline:addDays(0),  done:false },
  { id:"t3", title:"Client onboarding call – Mehra Corp",     desc:"Conduct initial onboarding session",                project:"p3", assignee:"m3", priority:"medium", labels:["l3","l7"], status:"To Do",       deadline:addDays(0),  done:false },
  { id:"t4", title:"Prepare weekly team status report",        desc:"Compile all project updates for weekly summary",    project:"p2", assignee:"me", priority:"medium", labels:["l4"],      status:"In Progress", deadline:addDays(1),  done:false },
  { id:"t5", title:"Send payment receipt to accounts",         desc:"Forward vendor payment receipt for reimbursement",  project:"p1", assignee:"m2", priority:"low",    labels:["l2"],      status:"Done",        deadline:addDays(-1), done:true  },
  { id:"t6", title:"Follow up on MOU signatures",              desc:"Check status of pending signatures on MOU",         project:"p1", assignee:"m1", priority:"high",   labels:["l1","l3"], status:"Review",      deadline:addDays(0),  done:false },
  { id:"t7", title:"Update CRM with new contacts",             desc:"Add contacts from last week's networking event",    project:"p3", assignee:"m3", priority:"low",    labels:["l7"],      status:"To Do",       deadline:addDays(2),  done:false },
  { id:"t8", title:"Incubation performance report for board",  desc:"Monthly board report on IIT Gandhinagar program",   project:"p1", assignee:"me", priority:"medium", labels:["l5"],      status:"To Do",       deadline:addDays(3),  done:false },
  { id:"t9", title:"Investor deck update – Seed round",        desc:"Update deck with latest traction numbers",          project:"p2", assignee:"m1", priority:"high",   labels:["l5","l6"], status:"To Do",       deadline:addDays(1),  done:false },
];

// ─── AI PARSER ────────────────────────────────────────────────────────────────
async function aiParseTask(text, projects, members, labels) {
  const prompt = `You are a task parser for a business productivity app called TeamFlow Pro.

Parse the following natural language task and extract structured data.

Available projects: ${projects.map(p=>p.name).join(", ")}
Available team members: ${members.map(m=>m.name).join(", ")}
Available labels: ${labels.map(l=>l.name).join(", ")}
Today's date: ${toISO(today)}

Input: "${text}"

Respond ONLY with valid JSON (no markdown fences, no explanation):
{
  "title": "Clean task title removing instruction words like 'Ask X to' or 'Tell Y to'",
  "desc": "Any extra context found in the input",
  "assigneeName": "Exact member name or null",
  "projectName": "Exact project name or null",
  "priority": "high | medium | low",
  "labelNames": ["array of exact label names from the list"],
  "deadline": "YYYY-MM-DD or null (resolve relative dates like 'Friday' or 'tomorrow')",
  "location": "location if mentioned or null"
}`;

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:800, messages:[{ role:"user", content:prompt }] })
  });
  const data = await res.json();
  const parsed = JSON.parse(data.content[0].text);
  return {
    title:    parsed.title || "",
    desc:     parsed.desc  || "",
    assignee: members.find(m => parsed.assigneeName && m.name.toLowerCase() === parsed.assigneeName.toLowerCase())?.id || "",
    project:  projects.find(p => parsed.projectName && p.name.toLowerCase() === parsed.projectName.toLowerCase())?.id || "",
    priority: parsed.priority || "medium",
    labels:   (parsed.labelNames||[]).map(n => labels.find(l=>l.name.toLowerCase()===n.toLowerCase())).filter(Boolean).map(l=>l.id),
    deadline: parsed.deadline || "",
    location: parsed.location || "",
  };
}

// ─── TINY REUSABLE COMPONENTS ──────────────────────────────────────────────────
function Avatar({ mid, members, size=28 }) {
  const m = members?.find(x=>x.id===mid) || (mid==="me"?{initials:"ME",color:T.accent}:null);
  if (!m) return <div style={{width:size,height:size,borderRadius:"50%",background:T.borderLight}}/>;
  return (
    <div title={m.name} style={{width:size,height:size,borderRadius:"50%",background:m.color,color:"#fff",
      display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*0.34,fontWeight:600,
      flexShrink:0,border:"2px solid rgba(255,255,255,0.85)",letterSpacing:"-0.5px"}}>
      {m.initials}
    </div>
  );
}

function PriBadge({ pri, sm }) {
  const p = PRI[pri] || PRI.medium;
  return <span style={{background:p.bg,color:p.color,border:`1px solid ${p.border}`,
    fontSize:sm?10:11,fontWeight:600,padding:sm?"1px 5px":"2px 8px",borderRadius:4,letterSpacing:"0.02em",whiteSpace:"nowrap"}}>
    {p.label}
  </span>;
}

function LabelPill({ lid, labels, sm }) {
  const l = labels?.find(x=>x.id===lid);
  if (!l) return null;
  return <span style={{background:l.color+"20",color:l.color,border:`1px solid ${l.color}40`,
    fontSize:sm?10:11,fontWeight:500,padding:sm?"1px 5px":"2px 7px",borderRadius:4,whiteSpace:"nowrap"}}>
    {l.name}
  </span>;
}

function StatBadge({ status }) {
  const s = STAT_STYLE[status] || STAT_STYLE["To Do"];
  return <span style={{background:s.bg,color:s.color,border:`1px solid ${s.border}`,
    fontSize:11,fontWeight:500,padding:"2px 8px",borderRadius:4}}>{status}</span>;
}

function Btn({ onClick, primary, danger, sm, disabled, children, style={} }) {
  const bg = primary ? T.accent : danger ? T.danger : T.card;
  const col = primary||danger ? "#fff" : T.text;
  return (
    <button onClick={onClick} disabled={disabled} style={{
      padding: sm?"5px 12px":"8px 16px", background: disabled?"#ccc":bg, color:disabled?"#fff":col,
      border: primary||danger?"none":`1px solid ${T.border}`, borderRadius:8, cursor:disabled?"not-allowed":"pointer",
      fontSize:sm?11:12, fontWeight:600, display:"flex", alignItems:"center", gap:6, ...style
    }}>{children}</button>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
function Sidebar({ view, setView, onAdd, search, setSearch, projects, tasks }) {
  const todayDue = tasks.filter(t=>t.deadline===toISO(today)&&!t.done).length;
  const nav = [
    { id:"today",    icon:<Home size={15}/>,        label:"Today",    badge:todayDue },
    { id:"kanban",   icon:<Kanban size={15}/>, label:"Board"     },
    { id:"calendar", icon:<Calendar size={15}/>,     label:"Calendar"  },
    { id:"projects", icon:<FolderOpen size={15}/>,   label:"Projects"  },
    { id:"teams",    icon:<Users size={15}/>,         label:"Teams"     },
    { id:"labels",   icon:<Tag size={15}/>,           label:"Labels"    },
    { id:"settings", icon:<Settings size={15}/>,      label:"Settings"  },
  ];
  const active = {background:T.sidebarActive,color:T.sidebarTextActive};
  const inactive = {background:"transparent",color:T.sidebarText};
  return (
    <aside style={{width:232,background:T.sidebar,display:"flex",flexDirection:"column",flexShrink:0,height:"100vh",overflow:"hidden"}}>
      {/* Profile row */}
      <div style={{padding:"16px 14px 0",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{display:"flex",alignItems:"center",gap:9}}>
          <div style={{width:33,height:33,borderRadius:"50%",background:T.accent,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:700,color:"#fff",border:"2px solid rgba(255,255,255,0.2)"}}>Y</div>
          <div>
            <div style={{fontSize:13,fontWeight:600,color:T.sidebarTextActive}}>You (Owner)</div>
            <div style={{fontSize:10,color:T.sidebarText}}>TeamFlow Workspace</div>
          </div>
        </div>
        <button onClick={()=>setView("teams")} style={{fontSize:10,color:T.sidebarText,background:T.sidebarActive,border:`1px solid ${T.sidebarBorder}`,borderRadius:5,padding:"3px 8px",cursor:"pointer"}}>Team</button>
      </div>
      {/* Add task */}
      <div style={{padding:"12px 12px 6px"}}>
        <button onClick={onAdd} style={{width:"100%",background:T.accent,color:"#fff",border:"none",borderRadius:8,padding:"9px 12px",cursor:"pointer",display:"flex",alignItems:"center",gap:8,fontWeight:700,fontSize:13,justifyContent:"center"}}>
          <Plus size={16}/> Add Task
        </button>
      </div>
      {/* Search */}
      <div style={{padding:"0 12px 8px",position:"relative"}}>
        <Search size={12} style={{position:"absolute",left:22,top:"50%",transform:"translateY(-50%)",color:T.sidebarText,pointerEvents:"none"}}/>
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tasks…"
          style={{width:"100%",background:T.sidebarActive,border:`1px solid ${T.sidebarBorder}`,borderRadius:6,
            padding:"7px 8px 7px 28px",color:T.sidebarTextActive,fontSize:12,outline:"none",boxSizing:"border-box"}}/>
      </div>
      {/* Nav */}
      <nav style={{flex:1,overflow:"auto",padding:"2px 8px"}}>
        {nav.map(n=>(
          <button key={n.id} onClick={()=>setView(n.id)} style={{
            width:"100%",display:"flex",alignItems:"center",justifyContent:"space-between",
            padding:"7px 9px",borderRadius:6,border:"none",cursor:"pointer",marginBottom:1,
            ...(view===n.id?active:inactive)
          }}>
            <span style={{display:"flex",alignItems:"center",gap:8,fontSize:13,fontWeight:view===n.id?500:400}}>
              {n.icon}{n.label}
            </span>
            {n.badge>0&&<span style={{background:T.danger,color:"#fff",fontSize:10,fontWeight:700,padding:"1px 6px",borderRadius:10,minWidth:18,textAlign:"center"}}>{n.badge}</span>}
          </button>
        ))}
        {/* Projects */}
        <div style={{margin:"14px 0 4px 9px",fontSize:10,fontWeight:600,color:T.sidebarText,letterSpacing:"0.08em",textTransform:"uppercase"}}>Projects</div>
        {projects.map(p=>(
          <button key={p.id} onClick={()=>setView("projects")} style={{
            width:"100%",display:"flex",alignItems:"center",gap:8,padding:"5px 9px",
            borderRadius:6,border:"none",cursor:"pointer",background:"transparent",color:T.sidebarText,fontSize:12,textAlign:"left",marginBottom:1
          }}>
            <div style={{width:8,height:8,borderRadius:"50%",background:p.color,flexShrink:0}}/>
            <span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.name}</span>
          </button>
        ))}
      </nav>
      {/* Footer */}
      <div style={{padding:"10px 14px",borderTop:`1px solid ${T.sidebarBorder}`,fontSize:10,color:T.sidebarText}}>
        TeamFlow Pro · MVP v1.0
      </div>
    </aside>
  );
}

// ─── TODAY VIEW ───────────────────────────────────────────────────────────────
function TodayView({ tasks, members, projects, labels, onToggle, onSelect, search }) {
  const [statusF, setStatusF] = useState("incomplete");
  const [priF,    setPriF]    = useState([]);
  const [tabF,    setTabF]    = useState("today"); // today | my | all
  const todayStr = toISO(today);

  const togglePri = p => setPriF(x => x.includes(p)?x.filter(v=>v!==p):[...x,p]);

  const visible = tasks.filter(t=>{
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    if (tabF==="today" && t.deadline!==todayStr) return false;
    if (tabF==="my"    && t.assignee!=="me") return false;
    if (statusF==="complete"   && !t.done) return false;
    if (statusF==="incomplete" &&  t.done) return false;
    if (priF.length && !priF.includes(t.priority)) return false;
    return true;
  }).sort((a,b)=>{
    if (a.done!==b.done) return a.done?1:-1;
    return {high:0,medium:1,low:2}[a.priority]-{high:0,medium:1,low:2}[b.priority];
  });

  const countToday    = tasks.filter(t=>t.deadline===todayStr&&!t.done).length;
  const countHigh     = tasks.filter(t=>t.deadline===todayStr&&!t.done&&t.priority==="high").length;
  const countOverdue  = tasks.filter(t=>t.deadline<todayStr&&!t.done).length;

  const statCards = [
    { label:"Due Today",    val:countToday,   color:T.accent  },
    { label:"High Priority",val:countHigh,    color:T.danger  },
    { label:"Overdue",      val:countOverdue, color:T.warning },
    { label:"Total Tasks",  val:tasks.filter(t=>!t.done).length, color:T.text },
  ];

  return (
    <div style={{padding:"28px 32px",flex:1,overflow:"auto",background:T.bg}}>
      {/* Header */}
      <div style={{marginBottom:22}}>
        <h1 style={{fontSize:22,fontWeight:700,color:T.text,margin:0}}>
          {tabF==="today"?"Today — "+today.toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"}):tabF==="my"?"My Tasks":"All Team Tasks"}
        </h1>
        <div style={{display:"flex",gap:12,marginTop:14,flexWrap:"wrap"}}>
          {statCards.map(s=>(
            <div key={s.label} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:10,padding:"12px 18px",minWidth:110}}>
              <div style={{fontSize:24,fontWeight:700,color:s.color,lineHeight:1}}>{s.val}</div>
              <div style={{fontSize:11,color:T.textMuted,marginTop:4}}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tab bar */}
      <div style={{display:"flex",gap:3,marginBottom:14,background:T.card,border:`1px solid ${T.border}`,borderRadius:8,padding:3,width:"fit-content"}}>
        {[["today","Today"],["my","My Tasks"],["all","All Team"]].map(([id,lbl])=>(
          <button key={id} onClick={()=>setTabF(id)} style={{padding:"5px 14px",borderRadius:6,border:"none",cursor:"pointer",
            fontSize:12,fontWeight:500,background:tabF===id?T.accent:"transparent",color:tabF===id?"#fff":T.textMuted}}>{lbl}</button>
        ))}
      </div>

      {/* Filter bar */}
      <div style={{display:"flex",gap:8,marginBottom:18,alignItems:"center",flexWrap:"wrap"}}>
        <span style={{fontSize:11,color:T.textMuted,display:"flex",alignItems:"center",gap:4}}><Filter size={11}/> Filter:</span>
        <select value={statusF} onChange={e=>setStatusF(e.target.value)} style={{fontSize:11,padding:"4px 8px",border:`1px solid ${T.border}`,borderRadius:6,background:T.card,color:T.text,cursor:"pointer",outline:"none"}}>
          <option value="all">All Status</option>
          <option value="incomplete">Incomplete</option>
          <option value="complete">Completed</option>
        </select>
        {["high","medium","low"].map(p=>(
          <button key={p} onClick={()=>togglePri(p)} style={{fontSize:11,padding:"4px 10px",borderRadius:6,cursor:"pointer",fontWeight:500,
            border:`1px solid ${priF.includes(p)?PRI[p].color:T.border}`,
            background:priF.includes(p)?PRI[p].bg:T.card,
            color:priF.includes(p)?PRI[p].color:T.textMuted}}>
            {PRI[p].label}
          </button>
        ))}
        {(priF.length>0||statusF!=="incomplete")&&<button onClick={()=>{setPriF([]);setStatusF("incomplete");}} style={{fontSize:11,color:T.danger,background:"none",border:"none",cursor:"pointer"}}>Clear</button>}
      </div>

      {/* Task list */}
      <div style={{display:"flex",flexDirection:"column",gap:3}}>
        {visible.length===0&&(
          <div style={{textAlign:"center",padding:"56px 0",color:T.textMuted}}>
            <CheckCircle2 size={42} style={{display:"block",margin:"0 auto 12px",opacity:0.25}}/>
            <div style={{fontSize:14,fontWeight:500}}>All clear here</div>
            <div style={{fontSize:12,marginTop:4}}>No tasks match your current filters.</div>
          </div>
        )}
        {visible.map(task=>{
          const proj  = projects.find(p=>p.id===task.project);
          const over  = isOver(task.deadline, task.done);
          return (
            <div key={task.id} style={{background:T.card,border:`1px solid ${task.done?T.borderLight:T.border}`,
              borderRadius:8,padding:"10px 14px",display:"flex",alignItems:"center",gap:12,
              opacity:task.done?0.55:1,cursor:"pointer",
              borderLeft:`3px solid ${task.priority==="high"&&!task.done?T.danger:"transparent"}`,
              transition:"box-shadow 0.1s"}}
              onClick={()=>onSelect(task)}>
              <button onClick={e=>{e.stopPropagation();onToggle(task.id);}} style={{background:"none",border:"none",cursor:"pointer",padding:0,flexShrink:0,color:task.done?T.success:T.textLight,display:"flex"}}>
                {task.done?<CheckCircle2 size={18}/>:<Circle size={18}/>}
              </button>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:13,fontWeight:500,color:T.text,textDecoration:task.done?"line-through":"none",
                  overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{task.title}</div>
                <div style={{display:"flex",alignItems:"center",gap:7,marginTop:4,flexWrap:"wrap"}}>
                  {proj&&<span style={{fontSize:11,color:proj.color,fontWeight:500}}>● {proj.name}</span>}
                  {task.labels.slice(0,2).map(lid=><LabelPill key={lid} lid={lid} labels={labels} sm/>)}
                  {task.deadline&&<span style={{fontSize:11,color:over?T.danger:T.textLight,display:"flex",alignItems:"center",gap:3}}>
                    <Clock size={10}/>{over?"Overdue · ":""}{fmtDate(task.deadline)}
                  </span>}
                </div>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
                <PriBadge pri={task.priority} sm/>
                <Avatar mid={task.assignee} members={members} size={24}/>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── KANBAN VIEW ──────────────────────────────────────────────────────────────
function KanbanView({ tasks, members, projects, labels, onMove, onToggle, onSelect }) {
  const [dragId, setDragId] = useState(null);
  const [overCol, setOverCol] = useState(null);
  const [cols]   = useState(STATUSES);

  return (
    <div style={{padding:"28px 24px",flex:1,overflow:"auto",background:T.bg}}>
      <h1 style={{fontSize:22,fontWeight:700,color:T.text,marginBottom:24,margin:"0 0 24px"}}>Board</h1>
      <div style={{display:"flex",gap:14,overflowX:"auto",paddingBottom:12,alignItems:"flex-start"}}>
        {cols.map(col=>{
          const colTasks = tasks.filter(t=>t.status===col);
          const ss = STAT_STYLE[col]||STAT_STYLE["To Do"];
          const isDrop = overCol===col;
          return (
            <div key={col}
              onDragOver={e=>{e.preventDefault();setOverCol(col);}}
              onDragLeave={()=>setOverCol(null)}
              onDrop={e=>{e.preventDefault();if(dragId){onMove(dragId,col);setDragId(null);setOverCol(null);}}}
              style={{width:270,flexShrink:0,background:isDrop?"rgba(9,105,218,0.06)":"#EAEEF2",borderRadius:12,
                padding:"12px 10px",border:`2px dashed ${isDrop?T.accent:"transparent"}`,transition:"all 0.15s",
                minHeight:100}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
                <span style={{fontSize:12,fontWeight:600,background:ss.bg,color:ss.color,border:`1px solid ${ss.border}`,
                  padding:"3px 10px",borderRadius:5}}>{col}</span>
                <span style={{fontSize:11,color:T.textMuted,fontWeight:500,background:"white",padding:"1px 7px",borderRadius:10,border:`1px solid ${T.border}`}}>{colTasks.length}</span>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {colTasks.map(task=>{
                  const proj = projects.find(p=>p.id===task.project);
                  const over = isOver(task.deadline, task.done);
                  const isDragging = dragId===task.id;
                  return (
                    <div key={task.id} draggable
                      onDragStart={e=>{e.dataTransfer.effectAllowed="move";setDragId(task.id);}}
                      onDragEnd={()=>setDragId(null)}
                      onClick={()=>onSelect(task)}
                      style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:8,padding:"10px 12px",
                        cursor:"grab",opacity:isDragging?0.4:task.done?0.55:1,
                        boxShadow:isDragging?"0 8px 24px rgba(0,0,0,0.15)":"none",transition:"opacity 0.15s"}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:6}}>
                        <button onClick={e=>{e.stopPropagation();onToggle(task.id);}} style={{background:"none",border:"none",cursor:"pointer",padding:0,color:task.done?T.success:T.textLight}}>
                          {task.done?<CheckCircle2 size={15}/>:<Circle size={15}/>}
                        </button>
                        <Avatar mid={task.assignee} members={members} size={22}/>
                      </div>
                      <div style={{fontSize:12,fontWeight:500,color:T.text,marginBottom:6,lineHeight:1.4,
                        textDecoration:task.done?"line-through":"none"}}>{task.title}</div>
                      {proj&&<div style={{fontSize:10,color:proj.color,fontWeight:500,marginBottom:6}}>● {proj.name}</div>}
                      <div style={{display:"flex",flexWrap:"wrap",gap:3,marginBottom:6}}>
                        {task.labels.slice(0,2).map(lid=><LabelPill key={lid} lid={lid} labels={labels} sm/>)}
                      </div>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                        <span style={{fontSize:10,color:over?T.danger:T.textLight,display:"flex",alignItems:"center",gap:3}}>
                          <Clock size={9}/>{fmtDate(task.deadline)}
                        </span>
                        <PriBadge pri={task.priority} sm/>
                      </div>
                    </div>
                  );
                })}
                {colTasks.length===0&&<div style={{textAlign:"center",padding:"20px 0",color:T.textLight,fontSize:11}}>Drop tasks here</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── PROJECTS VIEW ────────────────────────────────────────────────────────────
function ProjectsView({ projects, tasks, members }) {
  return (
    <div style={{padding:"28px 32px",flex:1,overflow:"auto",background:T.bg}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <h1 style={{fontSize:22,fontWeight:700,color:T.text,margin:0}}>Projects</h1>
        <Btn primary><Plus size={14}/>New Project</Btn>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(290px,1fr))",gap:16}}>
        {projects.map(p=>{
          const pTasks   = tasks.filter(t=>t.project===p.id);
          const done     = pTasks.filter(t=>t.done).length;
          const pct      = pTasks.length?Math.round(done/pTasks.length*100):0;
          const pMembers = [...new Set(pTasks.map(t=>t.assignee))].map(id=>members.find(m=>m.id===id)).filter(Boolean);
          return (
            <div key={p.id} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,padding:"20px",
              borderTop:`4px solid ${p.color}`,display:"flex",flexDirection:"column",gap:12}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div style={{fontSize:16,fontWeight:700,color:T.text}}>{p.name}</div>
                <span style={{fontSize:10,background:T.successBg,color:T.success,padding:"2px 9px",borderRadius:10,fontWeight:500,border:`1px solid ${T.successBorder}`}}>{p.status}</span>
              </div>
              <div style={{fontSize:12,color:T.textMuted,lineHeight:1.5}}>{p.desc}</div>
              <div>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                  <span style={{fontSize:11,color:T.textMuted}}>{done}/{pTasks.length} tasks</span>
                  <span style={{fontSize:11,fontWeight:700,color:p.color}}>{pct}%</span>
                </div>
                <div style={{background:T.borderLight,borderRadius:4,height:5,overflow:"hidden"}}>
                  <div style={{background:p.color,height:"100%",width:`${pct}%`,borderRadius:4,transition:"width 0.4s"}}/>
                </div>
              </div>
              <div style={{display:"flex",alignItems:"center",gap:-4}}>
                {pMembers.slice(0,5).map((m,i)=>(
                  <div key={m.id} style={{marginLeft:i>0?-7:0}}>
                    <Avatar mid={m.id} members={[m]} size={26}/>
                  </div>
                ))}
                {pMembers.length>5&&<span style={{fontSize:10,color:T.textMuted,marginLeft:10}}>+{pMembers.length-5}</span>}
                <div style={{flex:1}}/>
                <span style={{fontSize:11,color:T.textMuted}}>{pTasks.filter(t=>!t.done).length} open</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── TEAMS VIEW ───────────────────────────────────────────────────────────────
function TeamsView({ members, projects, tasks }) {
  const ROLE_STYLE = {
    Owner:  {bg:T.successBg, color:T.success},
    Admin:  {bg:T.accentBg,  color:T.accent},
    User:   {bg:T.warningBg, color:T.warning},
    Viewer: {bg:"#F3F4F6",   color:"#374151"},
  };
  return (
    <div style={{padding:"28px 32px",flex:1,overflow:"auto",background:T.bg}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <h1 style={{fontSize:22,fontWeight:700,color:T.text,margin:0}}>Team Members</h1>
        <Btn primary><Plus size={14}/>Invite Member</Btn>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        {members.map(m=>{
          const mt       = tasks.filter(t=>t.assignee===m.id);
          const active   = mt.filter(t=>!t.done).length;
          const high     = mt.filter(t=>t.priority==="high"&&!t.done).length;
          const overdue  = mt.filter(t=>isOver(t.deadline,t.done)).length;
          const mProjects= [...new Set(mt.map(t=>t.project))].map(id=>projects.find(p=>p.id===id)).filter(Boolean);
          const rs       = ROLE_STYLE[m.role]||ROLE_STYLE.Viewer;
          return (
            <div key={m.id} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:10,padding:"16px 20px",
              display:"flex",alignItems:"center",gap:16}}>
              <Avatar mid={m.id} members={[m]} size={46}/>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:14,fontWeight:600,color:T.text}}>{m.name}</div>
                <div style={{fontSize:12,color:T.textMuted,marginBottom:6}}>{m.email}</div>
                <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                  {mProjects.map(p=>(
                    <span key={p.id} style={{fontSize:10,color:p.color,background:p.color+"15",
                      padding:"1px 7px",borderRadius:4,fontWeight:500,border:`1px solid ${p.color}30`}}>● {p.name}</span>
                  ))}
                </div>
              </div>
              <div style={{textAlign:"right",flexShrink:0}}>
                <span style={{fontSize:11,fontWeight:500,background:rs.bg,color:rs.color,padding:"3px 10px",borderRadius:10}}>{m.role}</span>
                <div style={{display:"flex",gap:14,marginTop:8,justifyContent:"flex-end"}}>
                  <div style={{textAlign:"center"}}>
                    <div style={{fontSize:16,fontWeight:700,color:T.text}}>{active}</div>
                    <div style={{fontSize:10,color:T.textMuted}}>Active</div>
                  </div>
                  <div style={{textAlign:"center"}}>
                    <div style={{fontSize:16,fontWeight:700,color:high>0?T.danger:T.text}}>{high}</div>
                    <div style={{fontSize:10,color:T.textMuted}}>High Pri</div>
                  </div>
                  {overdue>0&&<div style={{textAlign:"center"}}>
                    <div style={{fontSize:16,fontWeight:700,color:T.warning}}>{overdue}</div>
                    <div style={{fontSize:10,color:T.textMuted}}>Overdue</div>
                  </div>}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── LABELS VIEW ──────────────────────────────────────────────────────────────
function LabelsView({ labels, tasks }) {
  return (
    <div style={{padding:"28px 32px",flex:1,overflow:"auto",background:T.bg}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24}}>
        <h1 style={{fontSize:22,fontWeight:700,color:T.text,margin:0}}>Labels</h1>
        <Btn primary><Plus size={14}/>New Label</Btn>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(210px,1fr))",gap:12}}>
        {labels.map(l=>{
          const lt = tasks.filter(t=>t.labels.includes(l.id));
          const open = lt.filter(t=>!t.done).length;
          return (
            <div key={l.id} style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:10,padding:"16px"}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
                <div style={{display:"flex",alignItems:"center",gap:9}}>
                  <div style={{width:12,height:12,borderRadius:"50%",background:l.color}}/>
                  <span style={{fontSize:14,fontWeight:600,color:T.text}}>{l.name}</span>
                </div>
                <MoreHorizontal size={14} style={{color:T.textMuted,cursor:"pointer"}}/>
              </div>
              <div style={{display:"flex",gap:12,marginBottom:10}}>
                <div><div style={{fontSize:18,fontWeight:700,color:T.text}}>{lt.length}</div><div style={{fontSize:10,color:T.textMuted}}>Total</div></div>
                <div><div style={{fontSize:18,fontWeight:700,color:open>0?l.color:T.text}}>{open}</div><div style={{fontSize:10,color:T.textMuted}}>Open</div></div>
              </div>
              <div style={{display:"flex",gap:3,flexWrap:"wrap"}}>
                {lt.slice(0,3).map(t=>(
                  <span key={t.id} style={{fontSize:10,color:T.textMuted,background:T.bg,padding:"1px 6px",
                    borderRadius:4,border:`1px solid ${T.border}`,overflow:"hidden",textOverflow:"ellipsis",
                    whiteSpace:"nowrap",maxWidth:130}}>{t.title}</span>
                ))}
                {lt.length>3&&<span style={{fontSize:10,color:T.textMuted}}>+{lt.length-3} more</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── CALENDAR VIEW ────────────────────────────────────────────────────────────
function CalendarView({ tasks }) {
  const [cur, setCur] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const y = cur.getFullYear(); const mo = cur.getMonth();
  const firstDay = new Date(y, mo, 1).getDay();
  const dim = new Date(y, mo+1, 0).getDate();
  const MN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  const DN = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const dayTasks = d => {
    const ds = `${y}-${String(mo+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
    return tasks.filter(t=>t.deadline===ds);
  };
  return (
    <div style={{padding:"28px 32px",flex:1,overflow:"auto",background:T.bg}}>
      <h1 style={{fontSize:22,fontWeight:700,color:T.text,margin:"0 0 24px"}}>Calendar</h1>
      <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,overflow:"hidden"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"14px 20px",borderBottom:`1px solid ${T.border}`}}>
          <button onClick={()=>setCur(new Date(y,mo-1,1))} style={{background:T.bg,border:`1px solid ${T.border}`,borderRadius:6,padding:"4px 12px",cursor:"pointer",fontSize:16,color:T.text}}>‹</button>
          <span style={{fontSize:16,fontWeight:700,color:T.text}}>{MN[mo]} {y}</span>
          <button onClick={()=>setCur(new Date(y,mo+1,1))} style={{background:T.bg,border:`1px solid ${T.border}`,borderRadius:6,padding:"4px 12px",cursor:"pointer",fontSize:16,color:T.text}}>›</button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",borderBottom:`1px solid ${T.border}`}}>
          {DN.map(d=><div key={d} style={{padding:"8px 0",textAlign:"center",fontSize:11,fontWeight:600,color:T.textMuted,letterSpacing:"0.04em"}}>{d}</div>)}
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)"}}>
          {Array.from({length:firstDay}).map((_,i)=><div key={"e"+i} style={{minHeight:78,borderRight:`1px solid ${T.borderLight}`,borderBottom:`1px solid ${T.borderLight}`}}/>)}
          {Array.from({length:dim}).map((_,i)=>{
            const d=i+1;
            const isT=d===today.getDate()&&mo===today.getMonth()&&y===today.getFullYear();
            const dt=dayTasks(d);
            return (
              <div key={d} style={{minHeight:78,padding:"6px",borderRight:`1px solid ${T.borderLight}`,borderBottom:`1px solid ${T.borderLight}`,background:isT?"#EBF5FF08":"transparent"}}>
                <div style={{width:22,height:22,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",
                  background:isT?T.accent:"transparent",color:isT?"#fff":T.text,fontSize:12,fontWeight:isT?700:400,marginBottom:3}}>{d}</div>
                {dt.slice(0,2).map(t=>(
                  <div key={t.id} style={{fontSize:9,background:PRI[t.priority]?.bg,color:PRI[t.priority]?.color,
                    borderRadius:3,padding:"1px 4px",marginBottom:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{t.title}</div>
                ))}
                {dt.length>2&&<div style={{fontSize:9,color:T.textMuted}}>+{dt.length-2}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── SETTINGS VIEW ────────────────────────────────────────────────────────────
function SettingsView() {
  const sections = [
    { title:"Profile",       items:["Edit name and email","Change profile photo","Update password","Notification preferences"] },
    { title:"Workspace",     items:["Workspace name","Team settings","Roles & permissions","Data export"] },
    { title:"Integrations",  items:["Google Calendar sync ✓","Google OAuth","WhatsApp Business (V2 Roadmap)","Voice-to-task (V2 Roadmap)"] },
    { title:"Notifications", items:["Email reminders","In-app alerts","Deadline escalations","Daily AI summary (V2)"] },
    { title:"Security",      items:["Two-factor auth","Active sessions","API keys","Audit log"] },
  ];
  return (
    <div style={{padding:"28px 32px",flex:1,overflow:"auto",background:T.bg}}>
      <h1 style={{fontSize:22,fontWeight:700,color:T.text,margin:"0 0 24px"}}>Settings</h1>
      <div style={{background:T.card,border:`1px solid ${T.border}`,borderRadius:12,overflow:"hidden",maxWidth:560}}>
        {sections.map((sec,si)=>(
          <div key={si}>
            <div style={{padding:"10px 20px",background:T.bg,fontSize:10,fontWeight:700,color:T.textMuted,letterSpacing:"0.08em",textTransform:"uppercase",borderBottom:`1px solid ${T.border}`,borderTop:si>0?`1px solid ${T.border}`:"none"}}>{sec.title}</div>
            {sec.items.map((item,ii)=>(
              <div key={ii} style={{padding:"13px 20px",display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:`1px solid ${T.borderLight}`,cursor:"pointer"}}>
                <span style={{fontSize:13,color:T.text}}>{item}</span>
                <ChevronRight size={14} style={{color:T.textMuted}}/>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── ADD TASK MODAL ───────────────────────────────────────────────────────────
function AddTaskModal({ onClose, onSave, projects, members, labels }) {
  const [tab, setTab]       = useState("manual");
  const [aiText, setAiText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiDone, setAiDone] = useState(false);
  const [form, setForm]     = useState({
    title:"", desc:"", project:"", assignee:"", priority:"medium",
    labels:[], deadline:"", status:"To Do", location:"",
  });

  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  const toggleLabel = id => set("labels", form.labels.includes(id)?form.labels.filter(l=>l!==id):[...form.labels,id]);

  const handleParse = async () => {
    if (!aiText.trim()) return;
    setAiLoading(true);
    try {
      const r = await aiParseTask(aiText, projects, members, labels);
      setForm(f=>({...f,...r}));
      setAiDone(true);
      setTab("manual");
    } catch {
      alert("AI parsing failed. Check your connection or try again.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSave = (another=false) => {
    if (!form.title.trim()) return;
    onSave({...form, id:`t${Date.now()}`, done:false});
    if (another) { setForm({title:"",desc:"",project:"",assignee:"",priority:"medium",labels:[],deadline:"",status:"To Do",location:""}); setAiDone(false); }
    else onClose();
  };

  const inp = {width:"100%",padding:"8px 10px",border:`1px solid ${T.border}`,borderRadius:6,
    fontSize:13,color:T.text,outline:"none",boxSizing:"border-box",background:"#fff"};
  const lbl = {fontSize:10,fontWeight:700,color:T.textMuted,letterSpacing:"0.06em",marginBottom:4,display:"block",textTransform:"uppercase"};

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.45)",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{background:T.card,borderRadius:14,width:"100%",maxWidth:560,maxHeight:"90vh",overflow:"auto",
        boxShadow:"0 24px 72px rgba(0,0,0,0.22)"}}>
        {/* Modal header */}
        <div style={{padding:"16px 20px",borderBottom:`1px solid ${T.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",position:"sticky",top:0,background:T.card,zIndex:10}}>
          <div style={{display:"flex",gap:2,background:T.bg,borderRadius:8,border:`1px solid ${T.border}`,padding:3}}>
            {[["manual","Manual"],["ai","✨ AI Parse"]].map(([id,lbl2])=>(
              <button key={id} onClick={()=>setTab(id)} style={{padding:"5px 14px",borderRadius:6,border:"none",cursor:"pointer",
                fontSize:12,fontWeight:500,background:tab===id?T.accent:"transparent",color:tab===id?"#fff":T.textMuted}}>{lbl2}</button>
            ))}
          </div>
          <button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",color:T.textMuted,padding:4,borderRadius:6}}><X size={17}/></button>
        </div>

        <div style={{padding:"20px"}}>
          {/* AI Tab */}
          {tab==="ai"&&(
            <div>
              <div style={{background:T.accentBg,border:`1px solid ${T.accentBorder}`,borderRadius:8,padding:"12px 14px",marginBottom:14}}>
                <div style={{fontSize:13,fontWeight:600,color:T.accent,marginBottom:4}}>✨ AI Task Parser (powered by Claude)</div>
                <div style={{fontSize:12,color:T.textMuted,lineHeight:1.5}}>Describe your task in plain English. Claude will extract the assignee, project, priority, deadline, and labels automatically.</div>
              </div>
              <div style={{fontSize:11,color:T.textMuted,marginBottom:8,padding:"6px 10px",background:T.bg,borderRadius:6}}>
                <strong>Example:</strong> <em>"Ask Rahul to submit the Grafillium incubation agreement by Friday, high priority, Legal label, project IIT Gandhinagar."</em>
              </div>
              <textarea value={aiText} onChange={e=>setAiText(e.target.value)}
                placeholder="Type your task in natural language…" rows={4}
                style={{...inp,resize:"vertical",lineHeight:1.6,fontFamily:"inherit"}}/>
              <button onClick={handleParse} disabled={aiLoading||!aiText.trim()} style={{
                marginTop:12,width:"100%",background:aiLoading||!aiText.trim()?"#D0D7DE":T.accent,
                color:"#fff",border:"none",borderRadius:8,padding:"10px",cursor:aiLoading?"not-allowed":"pointer",
                fontSize:13,fontWeight:600,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                {aiLoading?<><Loader2 size={14} style={{animation:"spin 1s linear infinite"}}/> Parsing with Claude…</>:<><Zap size={14}/> Parse Task</>}
              </button>
              {aiDone&&<div style={{marginTop:12,padding:"8px 12px",background:T.successBg,border:`1px solid ${T.successBorder}`,borderRadius:6,fontSize:12,color:T.success,display:"flex",alignItems:"center",gap:6}}><Check size={14}/> Parsed! Switch to Manual tab to review and edit before saving.</div>}
              <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
            </div>
          )}

          {/* Manual Form */}
          {tab==="manual"&&(
            <>
              {aiDone&&<div style={{marginBottom:14,padding:"8px 12px",background:T.accentBg,border:`1px solid ${T.accentBorder}`,borderRadius:6,fontSize:11,color:T.accent,display:"flex",alignItems:"center",gap:6}}><Zap size={12}/> AI pre-filled this form — review and edit before saving.</div>}
              <div style={{marginBottom:14}}>
                <label style={lbl}>Task Name *</label>
                <input value={form.title} onChange={e=>set("title",e.target.value)} placeholder="What needs to be done?" style={{...inp,fontSize:14,fontWeight:500}}/>
              </div>
              <div style={{marginBottom:14}}>
                <label style={lbl}>Description</label>
                <textarea value={form.desc} onChange={e=>set("desc",e.target.value)} placeholder="Additional context…" rows={2} style={{...inp,resize:"none",fontFamily:"inherit"}}/>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14}}>
                <div>
                  <label style={lbl}>Project</label>
                  <select value={form.project} onChange={e=>set("project",e.target.value)} style={inp}>
                    <option value="">No project</option>
                    {projects.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={lbl}>Assignee</label>
                  <select value={form.assignee} onChange={e=>set("assignee",e.target.value)} style={inp}>
                    <option value="">Unassigned</option>
                    {members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}
                    <option value="me">You (Owner)</option>
                  </select>
                </div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:12,marginBottom:14}}>
                <div>
                  <label style={lbl}>Priority</label>
                  <select value={form.priority} onChange={e=>set("priority",e.target.value)}
                    style={{...inp,background:PRI[form.priority]?.bg,color:PRI[form.priority]?.color,fontWeight:600}}>
                    <option value="high">🔴 High</option>
                    <option value="medium">🟡 Medium</option>
                    <option value="low">🟢 Low</option>
                  </select>
                </div>
                <div>
                  <label style={lbl}>Deadline</label>
                  <input type="date" value={form.deadline} onChange={e=>set("deadline",e.target.value)} style={inp}/>
                </div>
                <div>
                  <label style={lbl}>Status</label>
                  <select value={form.status} onChange={e=>set("status",e.target.value)} style={inp}>
                    {STATUSES.map(s=><option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div style={{marginBottom:14}}>
                <label style={lbl}>Labels</label>
                <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                  {labels.map(l=>(
                    <button key={l.id} onClick={()=>toggleLabel(l.id)} style={{
                      padding:"3px 10px",borderRadius:5,cursor:"pointer",fontSize:11,fontWeight:500,
                      border:`1px solid ${form.labels.includes(l.id)?l.color:T.border}`,
                      background:form.labels.includes(l.id)?l.color+"20":"transparent",
                      color:form.labels.includes(l.id)?l.color:T.textMuted}}>
                      {l.name}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{marginBottom:14}}>
                <label style={lbl}>Location / Link</label>
                <input value={form.location} onChange={e=>set("location",e.target.value)} placeholder="Optional location or URL" style={inp}/>
              </div>
              {/* Attachment drop zone */}
              <div style={{border:`1.5px dashed ${T.border}`,borderRadius:8,padding:"14px 16px",textAlign:"center",marginBottom:14}}>
                <Paperclip size={16} style={{color:T.textMuted,display:"block",margin:"0 auto 5px"}}/>
                <div style={{fontSize:12,color:T.textMuted}}>Drop files here or <span style={{color:T.accent,cursor:"pointer"}}>browse</span></div>
                <div style={{fontSize:10,color:T.textLight,marginTop:2}}>PDF · Word · Image · Link · Voice note</div>
              </div>
              {/* Google Calendar banner */}
              <div style={{display:"flex",alignItems:"center",gap:10,padding:"10px 12px",background:T.accentBg,borderRadius:8,border:`1px solid ${T.accentBorder}`}}>
                <Calendar size={15} style={{color:T.accent,flexShrink:0}}/>
                <div>
                  <div style={{fontSize:11,fontWeight:600,color:T.accent}}>Google Calendar Sync</div>
                  <div style={{fontSize:10,color:T.textMuted}}>Connect Google Calendar in Settings to auto-create events for deadlines</div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Modal footer */}
        {tab==="manual"&&(
          <div style={{padding:"12px 20px",borderTop:`1px solid ${T.border}`,display:"flex",justifyContent:"flex-end",gap:8,background:T.bg,position:"sticky",bottom:0}}>
            <Btn onClick={onClose}>Cancel</Btn>
            <Btn onClick={()=>handleSave(true)}>Save & Another</Btn>
            <Btn primary onClick={()=>handleSave(false)} disabled={!form.title.trim()}>Save Task</Btn>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── TASK DETAIL DRAWER ───────────────────────────────────────────────────────
function TaskDetailDrawer({ task, members, projects, labels, onClose, onToggle }) {
  const m    = members.find(x=>x.id===task.assignee)||(task.assignee==="me"?{name:"You (Owner)",initials:"ME",color:T.accent}:null);
  const proj = projects.find(p=>p.id===task.project);
  const tl   = task.labels.map(id=>labels.find(l=>l.id===id)).filter(Boolean);
  const over = isOver(task.deadline, task.done);
  const MetaBox = ({label,children})=>(
    <div style={{background:T.bg,padding:"10px 12px",borderRadius:8,border:`1px solid ${T.borderLight}`}}>
      <div style={{fontSize:9,fontWeight:700,color:T.textLight,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:5}}>{label}</div>
      {children}
    </div>
  );
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.32)",zIndex:150,display:"flex",justifyContent:"flex-end"}}>
      <div style={{background:T.card,width:440,height:"100vh",overflow:"auto",boxShadow:"-6px 0 32px rgba(0,0,0,0.14)"}}>
        {/* Drawer header */}
        <div style={{padding:"14px 18px",borderBottom:`1px solid ${T.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",position:"sticky",top:0,background:T.card,zIndex:2}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <button onClick={()=>onToggle(task.id)} style={{background:"none",border:"none",cursor:"pointer",color:task.done?T.success:T.textLight,display:"flex"}}>
              {task.done?<CheckCircle2 size={20}/>:<Circle size={20}/>}
            </button>
            <StatBadge status={task.status}/>
            <PriBadge pri={task.priority}/>
          </div>
          <button onClick={onClose} style={{background:"none",border:"none",cursor:"pointer",color:T.textMuted,padding:4,borderRadius:6}}><X size={17}/></button>
        </div>

        <div style={{padding:"20px"}}>
          <div style={{fontSize:19,fontWeight:700,color:T.text,marginBottom:8,lineHeight:1.35,
            textDecoration:task.done?"line-through":"none"}}>{task.title}</div>
          {task.desc&&<div style={{fontSize:13,color:T.textMuted,marginBottom:20,lineHeight:1.6,background:T.bg,padding:"10px 12px",borderRadius:8,border:`1px solid ${T.borderLight}`}}>{task.desc}</div>}

          {/* Meta grid */}
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:18}}>
            <MetaBox label="Assignee">
              {m?<div style={{display:"flex",alignItems:"center",gap:7}}>
                <div style={{width:22,height:22,borderRadius:"50%",background:m.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:8,fontWeight:700,color:"#fff",border:"2px solid white"}}>{m.initials}</div>
                <span style={{fontSize:13,color:T.text}}>{m.name}</span>
              </div>:<span style={{fontSize:13,color:T.textMuted}}>Unassigned</span>}
            </MetaBox>
            <MetaBox label="Project">
              {proj?<span style={{fontSize:13,fontWeight:500,color:proj.color}}>● {proj.name}</span>:<span style={{fontSize:13,color:T.textMuted}}>—</span>}
            </MetaBox>
            <MetaBox label="Deadline">
              <span style={{fontSize:13,fontWeight:500,color:over?T.danger:T.text}}>{task.deadline?fmtDate(task.deadline):"—"}{over?" (Overdue)":""}</span>
            </MetaBox>
            <MetaBox label="Location">
              <span style={{fontSize:13,color:task.location?T.text:T.textMuted}}>{task.location||"—"}</span>
            </MetaBox>
          </div>

          {/* Labels */}
          {tl.length>0&&<div style={{marginBottom:18}}>
            <div style={{fontSize:9,fontWeight:700,color:T.textLight,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:7}}>Labels</div>
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
              {tl.map(l=><LabelPill key={l.id} lid={l.id} labels={[l]}/>)}
            </div>
          </div>}

          {/* Calendar sync */}
          <div style={{marginBottom:18,padding:"12px 14px",background:T.accentBg,borderRadius:8,border:`1px solid ${T.accentBorder}`,display:"flex",alignItems:"center",gap:10}}>
            <Calendar size={15} style={{color:T.accent,flexShrink:0}}/>
            <div>
              <div style={{fontSize:12,fontWeight:600,color:T.accent}}>Google Calendar</div>
              <div style={{fontSize:11,color:T.textMuted}}>Connect in Settings to auto-sync deadlines</div>
            </div>
          </div>

          {/* Subtasks */}
          <div style={{marginBottom:18}}>
            <div style={{fontSize:9,fontWeight:700,color:T.textLight,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8}}>Subtasks</div>
            <div style={{color:T.textMuted,fontSize:12}}>No subtasks · <span style={{color:T.accent,cursor:"pointer"}}>+ Add subtask</span></div>
          </div>

          {/* Comments */}
          <div style={{marginBottom:18}}>
            <div style={{fontSize:9,fontWeight:700,color:T.textLight,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8}}>Comments & Activity <span style={{color:T.purple,fontWeight:500,textTransform:"none",fontSize:10}}>(V2)</span></div>
            <div style={{background:T.bg,border:`1px solid ${T.borderLight}`,borderRadius:8,padding:"10px 12px",fontSize:12,color:T.textMuted}}>
              Comments, activity history, and @mentions will be available in Version 2 of TeamFlow Pro.
            </div>
          </div>

          {/* V2 Feature callout */}
          <div style={{background:"linear-gradient(135deg,#FBF0FF,#EBF5FF)",border:`1px solid ${T.purpleBorder}`,borderRadius:10,padding:"14px 16px"}}>
            <div style={{fontSize:12,fontWeight:700,color:T.purple,marginBottom:6}}>🚀 Coming in Version 2</div>
            <div style={{display:"flex",flexDirection:"column",gap:4}}>
              {["WhatsApp task creation","Voice-to-task (AI transcription)","Approval workflows","AI daily summary","Team productivity reports","Missed deadline escalations"].map((f,i)=>(
                <div key={i} style={{fontSize:11,color:T.textMuted,display:"flex",alignItems:"center",gap:6}}>
                  <div style={{width:5,height:5,borderRadius:"50%",background:T.purple,flexShrink:0}}/>{f}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function TeamFlowPro() {
  const [view,     setView]     = useState("today");
  const [tasks, setTasks] = useState(() => { try { const s = localStorage.getItem("tf_tasks"); return s ? JSON.parse(s) : INIT_TASKS; } catch { return INIT_TASKS; } });
  useEffect(() => { localStorage.setItem("tf_tasks", JSON.stringify(tasks)); }, [tasks]);
  const [showAdd,  setShowAdd]  = useState(false);
  const [selTask,  setSelTask]  = useState(null);
  const [search,   setSearch]   = useState("");

  const addTask = (t) => setTasks(p=>[{...t,id:`t${Date.now()}`,done:false},...p]);
  const toggle  = (id) => {
    setTasks(p=>p.map(t=>t.id===id?{...t,done:!t.done,status:!t.done?"Done":"To Do"}:t));
    setSelTask(s=>s&&s.id===id?{...s,done:!s.done,status:!s.done?"Done":"To Do"}:s);
  };
  const move  = (id, status) => setTasks(p=>p.map(t=>t.id===id?{...t,status,done:status==="Done"}:t));
  const select = (task) => setSelTask(tasks.find(t=>t.id===task.id)||task);

  return (
    <div style={{display:"flex",height:"100vh",fontFamily:'-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",sans-serif',background:T.bg,overflow:"hidden"}}>
      <Sidebar view={view} setView={setView} onAdd={()=>setShowAdd(true)} search={search} setSearch={setSearch} projects={INIT_PROJECTS} tasks={tasks}/>
      <main style={{flex:1,overflow:"auto",display:"flex",flexDirection:"column"}}>
        {view==="today"    && <TodayView tasks={tasks} members={INIT_MEMBERS} projects={INIT_PROJECTS} labels={INIT_LABELS} onToggle={toggle} onSelect={select} search={search}/>}
        {view==="kanban"   && <KanbanView tasks={tasks} members={INIT_MEMBERS} projects={INIT_PROJECTS} labels={INIT_LABELS} onMove={move} onToggle={toggle} onSelect={select}/>}
        {view==="projects" && <ProjectsView projects={INIT_PROJECTS} tasks={tasks} members={INIT_MEMBERS}/>}
        {view==="teams"    && <TeamsView members={INIT_MEMBERS} projects={INIT_PROJECTS} tasks={tasks}/>}
        {view==="labels"   && <LabelsView labels={INIT_LABELS} tasks={tasks}/>}
        {view==="calendar" && <CalendarView tasks={tasks}/>}
        {view==="settings" && <SettingsView/>}
      </main>
      {showAdd && <AddTaskModal onClose={()=>setShowAdd(false)} onSave={t=>{addTask(t);setShowAdd(false);}} projects={INIT_PROJECTS} members={INIT_MEMBERS} labels={INIT_LABELS}/>}
      {selTask && <TaskDetailDrawer task={selTask} members={INIT_MEMBERS} projects={INIT_PROJECTS} labels={INIT_LABELS} onClose={()=>setSelTask(null)} onToggle={toggle}/>}
    </div>
  );
}
