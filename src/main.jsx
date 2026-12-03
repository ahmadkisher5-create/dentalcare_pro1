import React,{useEffect,useMemo,useState} from 'react';
import{createRoot}from'react-dom/client';
import{LayoutDashboard,Users,CalendarDays,ReceiptText,Plus,Trash2,Wallet,Stethoscope,Search,Menu,X,Download,Info}from'lucide-react';
import './style.css';

const KEY='dentalcare_pro_pwa_v1';
const initial={patients:[],appointments:[],invoices:[]};
function load(){try{return{...initial,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return initial}}
function App(){
 const[data,setData]=useState(load),[tab,setTab]=useState('home'),[modal,setModal]=useState(''),[search,setSearch]=useState('');
 useEffect(()=>{localStorage.setItem(KEY,JSON.stringify(data))},[data]);
 useEffect(()=>{if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})},[]);
 const update=(k,rows)=>setData(d=>({...d,[k]:rows}));
 const add=(k,row)=>update(k,[{id:crypto.randomUUID(),createdAt:new Date().toISOString(),...row},...data[k]]);
 const remove=(k,id)=>update(k,data[k].filter(x=>x.id!==id));
 const total=data.invoices.reduce((s,x)=>s+Number(x.total||0),0),paid=data.invoices.reduce((s,x)=>s+Number(x.paid||0),0);
 const nav=[['home','الرئيسية',LayoutDashboard],['patients','المرضى',Users],['appointments','المواعيد',CalendarDays],['invoices','الفواتير',ReceiptText]];
 const titles={home:'لوحة التحكم',patients:'ملفات المرضى',appointments:'المواعيد',invoices:'الفواتير'};
 const filtered=(rows,field)=>rows.filter(x=>(x[field]||'').toLowerCase().includes(search.toLowerCase()));
 return <div className="app">
  <header className="top"><div className="brand"><div className="logo"><Stethoscope/></div><div><b>DentalCare Pro</b><small>نظام إدارة عيادة الأسنان</small></div></div><span className="doctor">د. أيهم الكشر</span></header>
  <main>
   <div className="pagehead"><div><h1>{titles[tab]}</h1><p>إدارة العيادة بكل سهولة</p></div>{tab!=='home'&&<button className="primary" onClick={()=>setModal(tab)}><Plus size={18}/> إضافة</button>}</div>
   {tab==='home'&&<><section className="hero"><span>مرحباً بك في عيادتك</span><h2>د. أيهم الكشر</h2><p>رعاية أفضل… وإدارة أكثر تنظيماً</p></section>
    <div className="stats"><Stat icon={<Users/>} label="إجمالي المرضى" value={data.patients.length}/><Stat icon={<CalendarDays/>} label="المواعيد المسجلة" value={data.appointments.length}/><Stat icon={<ReceiptText/>} label="إجمالي الفواتير" value={money(total)}/><Stat icon={<Wallet/>} label="إجمالي المقبوض" value={money(paid)}/></div>
    <section className="panel"><h3>نظرة سريعة</h3><div className="quick">{nav.slice(1).map(([id,label,Icon])=><button key={id} onClick={()=>setTab(id)}><Icon/>{label}</button>)}</div></section>
    <section className="notice"><Info size={19}/><span>تُحفظ البيانات محلياً على هذا الجهاز. استخدم النسخ الاحتياطي بانتظام.</span></section>
   </>}
   {tab==='patients'&&<><SearchBox value={search} onChange={setSearch}/><div className="list">{filtered(data.patients,'name').map(p=><article className="item" key={p.id}><div className="avatar"><Users/></div><div className="grow"><b>{p.name}</b><small>{p.phone||'لا يوجد هاتف'} · العمر: {p.age||'—'}</small>{p.notes&&<small>{p.notes}</small>}</div><button className="icon danger" onClick={()=>remove('patients',p.id)} aria-label="حذف"><Trash2/></button></article>)}{!data.patients.length&&<Empty text="لا يوجد مرضى بعد"/>}</div></>}
   {tab==='appointments'&&<div className="list">{data.appointments.map(a=><article className="item" key={a.id}><div className="avatar amber"><CalendarDays/></div><div className="grow"><b>{a.name}</b><small>{a.date} · {a.time}</small><small>{a.reason||'موعد مراجعة'}</small></div><button className="icon danger" onClick={()=>remove('appointments',a.id)}><Trash2/></button></article>)}{!data.appointments.length&&<Empty text="لا توجد مواعيد مسجلة"/>}</div>}
   {tab==='invoices'&&<div className="list">{data.invoices.map(i=><article className="invoice" key={i.id}><div className="invoicehead"><b>{i.name}</b><button className="icon danger" onClick={()=>remove('invoices',i.id)}><Trash2/></button></div><small>{i.description||'علاج أسنان'} · {i.date}</small><div className="moneyrow"><span>الإجمالي <b>{money(i.total)}</b></span><span>المدفوع <b className="green">{money(i.paid)}</b></span><span>المتبقي <b className="red">{money(Math.max(0,i.total-i.paid))}</b></span></div></article>)}{!data.invoices.length&&<Empty text="لا توجد فواتير بعد"/>}</div>}
  </main>
  <nav className="bottom">{nav.map(([id,label,Icon])=><button className={tab===id?'active':''} key={id} onClick={()=>{setTab(id);setSearch('')}}><Icon/><span>{label}</span></button>)}</nav>
  {modal&&<FormModal type={modal} close={()=>setModal('')} save={row=>{add(modal,row);setModal('')}}/>}
 </div>
}
function Stat({icon,label,value}){return <div className="stat"><div>{icon}</div><strong>{value}</strong><small>{label}</small></div>}
function SearchBox({value,onChange}){return <label className="search"><Search size={18}/><input placeholder="ابحث عن مريض..." value={value} onChange={e=>onChange(e.target.value)}/></label>}
function Empty({text}){return <div className="empty"><Users size={34}/><b>{text}</b><small>اضغط على إضافة للبدء</small></div>}
function FormModal({type,close,save}){
 const[form,setForm]=useState({date:new Date().toISOString().slice(0,10),time:'09:00',paid:'0'});
 const set=(k,v)=>setForm(f=>({...f,[k]:v}));
 const configs={
 patients:{title:'إضافة مريض',fields:[['name','اسم المريض','text',true],['phone','رقم الهاتف','tel'],['age','العمر','number'],['notes','ملاحظات طبية','textarea']]},
 appointments:{title:'إضافة موعد',fields:[['name','اسم المريض','text',true],['date','التاريخ','date',true],['time','الوقت','time',true],['reason','سبب الزيارة','text']]},
 invoices:{title:'إضافة فاتورة',fields:[['name','اسم المريض','text',true],['description','العلاج / الوصف','text'],['total','المبلغ الإجمالي','number',true],['paid','المبلغ المدفوع','number']]}
 };
 const c=configs[type];
 return <div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&close()}><form className="modal" onSubmit={e=>{e.preventDefault();const row={...form};if(type==='invoices'){row.total=Number(row.total);row.paid=Number(row.paid||0);if(row.total<0||row.paid<0){alert('أدخل مبالغ صحيحة');return}}save(row)}}><div className="modalhead"><h2>{c.title}</h2><button type="button" className="icon" onClick={close}><X/></button></div>
 {c.fields.map(([key,label,kind,required])=><label className="field" key={key}>{label}{kind==='textarea'?<textarea value={form[key]||''} onChange={e=>set(key,e.target.value)}/>:<input type={kind} required={!!required} min={kind==='number'?'0':undefined} value={form[key]??''} onChange={e=>set(key,e.target.value)}/>}</label>)}
 <button className="primary full" type="submit">حفظ البيانات</button></form></div>
}
function money(v){return new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(Number(v)||0)}
createRoot(document.getElementById('root')).render(<App/>);
