// Keep the existing JavaScript code but add enhancements for the new UI

/* ======= App State & Utilities ======= */
const state = {
  user: null, // {id, name, role: 'patient'|'doctor'|'admin'}
  notifications: [],
  doctors: [
    { id:'D100', name:'د. أحمد علي', specialty:'باطنة' },
    { id:'D101', name:'د. سارة حسن', specialty:'أطفال' },
    { id:'D102', name:'د. محمود سمير', specialty:'جراحة' },
    { id:'D103', name:'د. ندى صالح', specialty:'عيون' }
  ]
};

const $ = sel => document.querySelector(sel);
const saveStore = (k,v)=>localStorage.setItem(k,JSON.stringify(v));
const loadStore = (k,def)=> JSON.parse(localStorage.getItem(k) || JSON.stringify(def));

/* load persisted data */
let DB = loadStore('ehospital_db', {
  users: {},        // users[id] = {id, name, role, cart:[], files:[], appointments:[], reports:[]}
  appointments: [], // global if needed
  notifications: []
});
state.notifications = DB.notifications || [];

/* ======= UI: Sidebar Menu ======= */
const menusByRole = {
  guest: [
    {id:'home', label:'الرئيسية', icon: '🏠'},
    {id:'browse', label:'خدماتنا', icon: '🔍'},
    {id:'loginPatient', label:'دخول / تسجيل مريض', icon: '👤'},
    {id:'loginDoctor', label:'دخول طبيب', icon: '👨‍⚕️'}
  ],
  patient: [
    {id:'dashboard', label:'لوحة المريض', icon: '📊'},
    {id:'book', label:'حجز موعد', icon: '📅'},
    {id:'myAppointments', label:'مواعيدي', icon: '⏰'},
    {id:'reports', label:'تقاريري', icon: '📋'},
    {id:'files', label:'ملفاتي', icon: '📁'},
    {id:'pharmacy', label:'صيدلية (طلب أدوية)', icon: '💊'},
    {id:'chat', label:'مراسلة', icon: '💬'},
  ],
  doctor: [
    {id:'doctorDashboard', label:'لوحة الطبيب', icon: '📊'},
    {id:'doctorAppts', label:'مواعيدي', icon: '⏰'},
    {id:'addReport', label:'إضافة تقرير للمريض', icon: '➕'},
    {id:'manageFiles', label:'ملفات المرضى', icon: '📂'},
    {id:'chat', label:'مراسلة', icon: '💬'}
  ],
  admin: [
    {id:'adminPanel', label:'لوحة الإدارة', icon: '⚙️'},
    {id:'stats', label:'تقارير وإحصائيات', icon: '📈'}
  ]
};

function renderMenu(){
  const menu = $('#menu'); menu.innerHTML = '';
  const role = state.user ? state.user.role : 'guest';
  const items = menusByRole[role] || menusByRole['guest'];
  items.forEach(it=>{
    const btn = document.createElement('button');
    btn.innerHTML = `<span>${it.icon}</span> <span>${it.label}</span>`;
    btn.onclick = ()=>navigateTo(it.id);
    btn.id = 'menu_'+it.id;
    menu.appendChild(btn);
  });
}
renderMenu();

/* ======= Navigation & Views ======= */
function navigateTo(view, opts={}){
  // clear active
  document.querySelectorAll('#menu button').forEach(b=>b.classList.remove('active'));
  const b = document.getElementById('menu_'+view); if(b) b.classList.add('active');
  // render
  const main = $('#mainView'); 
  main.innerHTML = '';
  main.classList.remove('animate-in');
  setTimeout(() => {
    main.classList.add('animate-in');
  }, 10);
  
  switch(view){
    case 'home': return renderHome(main);
    case 'browse': return renderBrowse(main);
    case 'loginPatient': return renderLoginPatient(main);
    case 'loginDoctor': return renderLoginDoctor(main);
    case 'dashboard':
    case 'patientDashboard': return renderPatientDashboard(main);
    case 'book': return renderBook(main);
    case 'myAppointments': return renderMyAppointments(main);
    case 'reports': return renderPatientReports(main);
    case 'files': return renderPatientFiles(main);
    case 'pharmacy': return renderPharmacy(main);
    case 'chat': return renderChat(main);
    case 'doctorDashboard': return renderDoctorDashboard(main);
    case 'doctorAppts': return renderDoctorAppointments(main);
    case 'addReport': return renderAddReport(main);
    case 'manageFiles': return renderManageFiles(main);
    case 'adminPanel': return renderAdmin(main);
    default: return renderHome(main);
  }
}

/* ======= Initial view ======= */
navigateTo('home');

/* ======= Helpers ======= */
function setUser(u){
  state.user = u;
  $('#userName').textContent = u ? u.name : 'زائر';
  $('#userRole').textContent = u ? (u.role === 'patient' ? 'مريض' : u.role === 'doctor' ? 'طبيب' : 'إدارة') : 'غير مسجل';
  $('#userAvatar').textContent = u ? (u.name.split(' ')[0][0] || 'م') : 'م';
  renderMenu();
  saveDB();
}

/* notifications */
function pushNotif(text){
  const n = {id:Date.now(), text, read:false, date:new Date().toLocaleString()};
  DB.notifications.unshift(n);
  saveDB();
  updateNotifUI();
}
function updateNotifUI(){
  $('#nCount').textContent = DB.notifications.filter(n=>!n.read).length;
}
updateNotifUI();

function saveDB(){ saveStore('ehospital_db', DB); }

/* ======= Views Implementation ======= */

function renderHome(root){
  root.innerHTML = `
    <div class="grid2">
      <div class="card">
        <h2><span>🏥</span>مرحبا بك في مستشفى الحياة</h2>
        <p class="small">نظام إلكتروني تجريبي لتسهيل الخدمات الطبية للمواطنين.</p>
        
        <div class="cards-grid mt-2">
          <div class="service-card" onclick="navigateTo('book')">
            <div class="service-icon">📅</div>
            <div>حجز مواعيد</div>
            <div class="small mt-1">احجز بسهولة من لوحة المريض</div>
          </div>
          <div class="service-card" onclick="navigateTo('reports')">
            <div class="service-icon">🧪</div>
            <div>تقارير وفحوصات</div>
            <div class="small mt-1">اطلع على نتائج تحاليلك وأشعة</div>
          </div>
          <div class="service-card" onclick="navigateTo('pharmacy')">
            <div class="service-icon">💊</div>
            <div>صيدلية إلكترونية</div>
            <div class="small mt-1">طلب أدوية أونلاين</div>
          </div>
          <div class="service-card" onclick="navigateTo('chat')">
            <div class="service-icon">💬</div>
            <div>استشارات فورية</div>
            <div class="small mt-1">تواصل مع الأطباء</div>
          </div>
        </div>
      </div>

      <div class="card">
        <h2><span>⚡</span>خدمات سريعة</h2>
        <ul class="list">
          <li>💬 استشارات فورية<button class="primary" onclick="navigateTo('chat')">اذهب</button></li>
          <li>💳 دفع فواتير<button class="ghost" onclick="alert('ممكن نربط بوابة دفع لاحقًا')">تجربة</button></li>
          <li>💊 طلب أدوية<button class="primary" onclick="navigateTo('pharmacy')">اطلب الآن</button></li>
        </ul>
        
        <div class="stat-card mt-2">
          <div class="small">عدد المرضى المسجلين</div>
          <div class="stat-number">${Object.keys(DB.users).length}</div>
        </div>
      </div>
    </div>

    <div class="mt-3 grid2">
      <div class="card">
        <h2><span>👨‍⚕️</span>أطباء مميزون</h2>
        <table>
          <thead><tr><th>الطبيب</th><th>التخصص</th><th></th></tr></thead>
          <tbody>${state.doctors.map(d=>`<tr><td>${d.name}</td><td>${d.specialty}</td><td><button class="primary" onclick="alert('عرض بروفايل ودور الحجز ممكن')">عرض</button></td></tr>`).join('')}</tbody>
        </table>
      </div>

      <div class="card">
        <h2><span>📈</span>احصاءات سريعة</h2>
        <div class="grid2">
          <div class="stat-card">
            <div class="small">المرضى المسجلين</div>
            <div class="stat-number">${Object.keys(DB.users).length}</div>
          </div>
          <div class="stat-card">
            <div class="small">المواعيد</div>
            <div class="stat-number">${DB.appointments ? DB.appointments.length : 0}</div>
          </div>
        </div>
        <div class="mt-2 text-center">
          <button class="primary" onclick="pushNotif('تذكير: تحديث الإشتراك التجريبي')">إنشاء إشعار اختبار</button>
        </div>
      </div>
    </div>
  `;
}

/* Browse */
function renderBrowse(root){
  root.innerHTML = `
    <div class="card">
      <h2><span>🔍</span>خدماتنا</h2>
      <p class="small">قائمة طويلة من الخدمات يمكن إضافتها: حجز عمليات، رعاية منزلية، فحوصات منزلية، قسم طوارئ، صيدلية إلكترونية...</p>
      
      <div class="cards-grid mt-2">
        <div class="service-card">
          <div class="service-icon">🏥</div>
          <div>حجز عيادات</div>
        </div>
        <div class="service-card">
          <div class="service-icon">🧪</div>
          <div>تحاليل وأشعة</div>
        </div>
        <div class="service-card">
          <div class="service-icon">📝</div>
          <div>روشتات إلكترونية</div>
        </div>
        <div class="service-card">
          <div class="service-icon">💊</div>
          <div>متجر أدوية</div>
        </div>
        <div class="service-card">
          <div class="service-icon">🏠</div>
          <div>رعاية منزلية</div>
        </div>
        <div class="service-card">
          <div class="service-icon">🚑</div>
          <div>طوارئ</div>
        </div>
      </div>
    </div>
  `;
}

/* Login Patient */
function renderLoginPatient(root){
  root.innerHTML = `
    <section class="card">
      <h2><span>👤</span>دخول / تسجيل مريض</h2>
      <p class="small">إذا لم يكن لديك حساب، سيتم إنشاؤه تلقائيًا عند إدخال اسم جديد.</p>
      
      <div class="mt-2">
        <div class="form-group">
          <label class="form-label">الرقم القومي / رقم المريض</label>
          <input id="input_pid" placeholder="مثال: P001" />
        </div>
        <div class="form-group">
          <label class="form-label">الاسم الكامل</label>
          <input id="input_pname" placeholder="الاسم الكامل" />
        </div>
        
        <div class="actions">
          <button class="ghost" onclick="navigateTo('home')">إلغاء</button>
          <button class="primary" onclick="doLoginPatient()">دخول / تسجيل</button>
        </div>
        <p id="loginMsg" class="small mt-1"></p>
      </div>
    </section>
  `;
}
function doLoginPatient(){
  const id = $('#input_pid').value.trim(); const name = $('#input_pname').value.trim() || id;
  if(!id){ $('#loginMsg').textContent='من فضلك أدخل رقم المريض'; return; }
  if(!DB.users[id]) DB.users[id] = { id,name, role:'patient', cart:[], files:[], appointments:[], reports:[] };
  setUser(DB.users[id]);
  $('#loginMsg').textContent = '✅ تم تسجيل الدخول كمريض';
  navigateTo('patientDashboard');
  saveDB();
}

/* Login Doctor */
function renderLoginDoctor(root){
  root.innerHTML = `
    <section class="card">
      <h2><span>👨‍⚕️</span>دخول الطبيب</h2>
      
      <div class="form-group">
        <label class="form-label">كود الطبيب</label>
        <input id="input_did" placeholder="مثال: D100" />
      </div>
      <div class="form-group">
        <label class="form-label">اسم الطبيب (اختياري)</label>
        <input id="input_dname" placeholder="اسم الطبيب" />
      </div>
      
      <div class="actions">
        <button class="ghost" onclick="navigateTo('home')">إلغاء</button>
        <button class="primary" onclick="doLoginDoctor()">دخول</button>
      </div>
      <p id="dLoginMsg" class="small mt-1"></p>
    </section>
  `;
}
function doLoginDoctor(){
  const id = $('#input_did').value.trim(); const name = $('#input_dname').value.trim() || id;
  if(!id){ $('#dLoginMsg').textContent='من فضلك أدخل كود الطبيب'; return; }
  if(!DB.users[id]) DB.users[id] = { id,name, role:'doctor', files:[], appointments:[], reports:[] };
  setUser(DB.users[id]);
  $('#dLoginMsg').textContent = '✅ تم تسجيل الدخول كطبيب';
  navigateTo('doctorDashboard');
  saveDB();
}

/* Patient Dashboard */
function renderPatientDashboard(root){
  root.innerHTML = `
    <div class="card">
      <h2><span>📊</span>مرحبًا ${state.user.name}</h2>
      <p class="small">لوحة المريض — ملخص سريع</p>
      
      <div class="grid2 mt-2">
        <div class="card">
          <h3>مواعيد قادمة</h3>
          <ul id="upcomingList" class="list"></ul>
        </div>
        <div class="card">
          <h3>التقارير الحديثة</h3>
          <ul id="miniReports" class="list"></ul>
        </div>
      </div>
      
      <div class="grid3 mt-2">
        <div class="stat-card">
          <div class="small">عدد المواعيد</div>
          <div class="stat-number">${(DB.users[state.user.id].appointments || []).length}</div>
        </div>
        <div class="stat-card">
          <div class="small">عدد التقارير</div>
          <div class="stat-number">${(DB.users[state.user.id].reports || []).length}</div>
        </div>
        <div class="stat-card">
          <div class="small">الملفات المرفوعة</div>
          <div class="stat-number">${(DB.users[state.user.id].files || []).length}</div>
        </div>
      </div>
    </div>
  `;
  const user = DB.users[state.user.id];
  const up = user.appointments || [];
  $('#upcomingList').innerHTML = up.length ? up.map(a=>`<li>${a.date} ${a.time} — ${a.specialty} <button class="ghost" onclick="cancelAppointment('${state.user.id}','${a.date}','${a.time}')">إلغاء</button></li>`).join('') : '<li>لا توجد مواعيد</li>';
  const reps = user.reports || [];
  $('#miniReports').innerHTML = reps.length ? reps.slice(0,4).map(r=>`<li>${r.date} — ${r.doctor}: ${r.text.slice(0,50)}...</li>`).join('') : '<li>لا توجد تقارير حالياً</li>';
}

/* Book appointment */
function renderBook(root){
  root.innerHTML = `
    <div class="card">
      <h2><span>📅</span>حجز موعد</h2>
      <p class="small">اختر التخصص، الطبيب (اختياري)، التاريخ والوقت</p>
      
      <div class="mt-2">
        <div class="form-group">
          <label class="form-label">التخصص</label>
          <select id="bookSpecialty">${[...new Set(state.doctors.map(d=>d.specialty))].map(s=>`<option>${s}</option>`)}</select>
        </div>
        
        <div class="form-group">
          <label class="form-label">الطبيب (اختياري)</label>
          <select id="bookDoctor"><option value="">اختر طبيب (اختياري)</option>${state.doctors.map(d=>`<option value="${d.id}">${d.name} — ${d.specialty}</option>`).join('')}</select>
        </div>
        
        <div class="row">
          <div class="col">
            <label class="form-label">التاريخ</label>
            <input type="date" id="bookDate" />
          </div>
          <div class="col">
            <label class="form-label">الوقت</label>
            <input type="time" id="bookTime" />
          </div>
        </div>
        
        <div class="actions">
          <button class="ghost" onclick="navigateTo('patientDashboard')">رجوع</button>
          <button class="primary" onclick="submitBooking()">احجز</button>
        </div>
        <p id="bookMsg" class="small mt-1"></p>
      </div>
    </div>
  `;
}
function submitBooking(){
  if(!state.user || state.user.role!=='patient'){ alert('سجل دخول كمريض أولاً'); return; }
  const specialty = $('#bookSpecialty').value;
  const doctorId = $('#bookDoctor').value || null;
  const date = $('#bookDate').value; const time = $('#bookTime').value;
  if(!date||!time){ $('#bookMsg').textContent='أدخل التاريخ والوقت'; return; }
  const u = DB.users[state.user.id];
  u.appointments = u.appointments || [];
  u.appointments.push({ specialty, doctorId, date, time });
  DB.appointments = DB.appointments || [];
  DB.appointments.push({patient:u.id, specialty, doctorId, date, time});
  saveDB();
  pushNotif(`تم حجز موعد جديد للمريض ${u.name} بتاريخ ${date} الساعة ${time}`);
  $('#bookMsg').textContent = '✅ تم حجز الموعد';
}

/* My Appointments */
function renderMyAppointments(root){
  root.innerHTML = `
    <div class="card">
      <h2><span>⏰</span>مواعيدي</h2>
      <div id="appointmentsTable"></div>
    </div>
  `;
  const u = DB.users[state.user.id] || {appointments:[]};
  const html = u.appointments && u.appointments.length ? `<table><thead><tr><th>التاريخ</th><th>الوقت</th><th>التخصص</th><th>طبيب</th><th></th></tr></thead><tbody>${u.appointments.map(a=>`<tr><td>${a.date}</td><td>${a.time}</td><td>${a.specialty}</td><td>${(state.doctors.find(d=>d.id===a.doctorId)||{}).name || '-'}</td><td><button class="ghost" onclick="cancelAppointment('${u.id}','${a.date}','${a.time}')">إلغاء</button></td></tr>`).join('')}</tbody></table>` : '<div class="small">لا توجد مواعيد محفوظة</div>';
  $('#appointmentsTable').innerHTML = html;
}
function cancelAppointment(uid,date,time){
  const u = DB.users[uid];
  if(!u) return;
  u.appointments = (u.appointments||[]).filter(a=>!(a.date===date && a.time===time));
  DB.appointments = (DB.appointments||[]).filter(a=>!(a.patient===uid && a.date===date && a.time===time));
  saveDB();
  pushNotif(`تم إلغاء موعد ${uid} بتاريخ ${date}`);
  navigateTo('myAppointments');
}

/* Patient Reports */
function renderPatientReports(root){
  root.innerHTML = `
    <div class="card">
      <h2><span>📋</span>تقاريرك الطبية</h2>
      <div id="reportsList"></div>
    </div>
  `;
  const u = DB.users[state.user.id] || {reports:[]};
  const list = u.reports || [];
  $('#reportsList').innerHTML = list.length ? list.map(r=>`<div class="card mt-1"><div class="small">${r.date} — ${r.doctor}</div><div class="mt-1">${r.text}</div>${r.files?`<div class="mt-1">مرفقات: ${r.files.map(f=>`<a href="${f.data}" download="${f.name}">${f.name}</a>`).join(' ، ')}</div>`:''}</div>`).join('') : '<div class="small">لا توجد تقارير</div>';
}

/* Files upload / patient */
function renderPatientFiles(root){
  root.innerHTML = `
    <div class="card">
      <h2><span>📁</span>ملفاتي (رفع تقارير / أشعة)</h2>
      
      <div class="form-group">
        <label class="form-label">اختر الملفات</label>
        <input type="file" id="fileInput" multiple />
      </div>
      
      <div class="form-group">
        <label class="form-label">وصف الملف (اختياري)</label>
        <input id="fileDesc" placeholder="وصف الملف" />
      </div>
      
      <div class="actions">
        <button class="primary" onclick="uploadFiles()">رفع</button>
      </div>
      
      <div id="filesList" class="mt-2"></div>
    </div>`;
  showFilesList();
}
function uploadFiles(){
  const inp = $('#fileInput'); const desc = $('#fileDesc').value || '';
  const files = inp.files;
  if(!files.length){ alert('اختر ملف أو أكثر'); return; }
  const u = DB.users[state.user.id]; u.files = u.files || [];
  const readers = [];
  for(const f of files){
    readers.push(new Promise(res=>{
      const r = new FileReader();
      r.onload = e => { u.files.push({name:f.name, type:f.type, size:f.size, data:e.target.result, desc, date:new Date().toLocaleString()}); res(); };
      r.readAsDataURL(f);
    }));
  }
  Promise.all(readers).then(()=>{ saveDB(); showFilesList(); pushNotif('تم رفع ملفات جديدة'); $('#fileInput').value=''; $('#fileDesc').value=''; });
}
function showFilesList(){
  const u = DB.users[state.user.id];
  const list = (u && u.files) || [];
  $('#filesList').innerHTML = list.length ? list.map(f=>`<div class="card mt-1"><div class="small">${f.name} — ${f.size} bytes — ${f.date}</div><div class="mt-1">${f.desc || ''} <a href="${f.data}" download="${f.name}" class="primary" style="padding:4px 8px;display:inline-block">تحميل</a></div></div>`).join('') : '<div class="small">لا توجد ملفات</div>';
}

/* Pharmacy */
function renderPharmacy(root){
  const meds = [
    {id:'M01', name:'باراسيتامول 500mg', price:15},
    {id:'M02', name:'أموكسيسيلين 250mg', price:45},
    {id:'M03', name:'مضاد حموضة', price:20}
  ];
  root.innerHTML = `
    <div class="card">
      <h2><span>💊</span>صيدلية</h2>
      
      <table>
        <thead>
          <tr>
            <th>الدواء</th>
            <th>السعر (جنيه)</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${meds.map(m=>`
            <tr>
              <td>${m.name}</td>
              <td>${m.price}</td>
              <td>
                <button class="primary" onclick="addToCart('${m.id}','${m.name}',${m.price})">
                  أضف للسلة
                </button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
      
      <div class="mt-2">
        <h3>سلة المشتريات</h3>
        <div id="cartArea"></div>
      </div>
    </div>`;
  renderCart();
}
function addToCart(id,name,price){
  if(!state.user){ alert('سجل دخولك كمريض لطلب الأدوية'); return; }
  const u = DB.users[state.user.id]; u.cart = u.cart || [];
  u.cart.push({id,name,price});
  saveDB(); renderCart();
  pushNotif(`تم إضافة ${name} إلى السلة`);
}
function renderCart(){
  const u = state.user ? DB.users[state.user.id] : null;
  const area = $('#cartArea'); if(!area) return;
  const cart = (u && u.cart) || [];
  if(!cart.length){ area.innerHTML = '<div class="small">السلة فارغة</div>'; return; }
  
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  
  area.innerHTML = `
    <ul class="list">
      ${cart.map((c,i)=>`
        <li>
          ${c.name} — ${c.price} جنيه
          <button class="ghost" onclick="removeFromCart(${i})">حذف</button>
        </li>
      `).join('')}
    </ul>
    <div class="mt-1" style="text-align: left; font-weight: 600">المجموع: ${total} جنيه</div>
    <div class="actions mt-1">
      <button class="primary" onclick="checkout()">تأكيد الطلب</button>
    </div>`;
}
function removeFromCart(i){ const u = DB.users[state.user.id]; u.cart.splice(i,1); saveDB(); renderCart(); }
function checkout(){ 
  const u = DB.users[state.user.id]; 
  if(!u.cart || !u.cart.length) return; 
  
  const total = u.cart.reduce((sum, item) => sum + item.price, 0);
  pushNotif('تم إنشاء طلب أدوية جديد بقيمة ' + total + ' جنيه'); 
  u.cart = []; 
  saveDB(); 
  renderCart(); 
  alert('تم تأكيد الطلب (محاكاة)'); 
}

/* Chat (local simulation) */
function renderChat(root){
  root.innerHTML = `
    <div class="card">
      <h2><span>💬</span>دردشة / استشارة سريعة</h2>
      
      <div class="chat">
        <div class="messages" id="messages"></div>
        <div class="compose">
          <input id="chatInput" placeholder="اكتب رسالتك..." />
          <button class="primary" onclick="sendMsg()">إرسال</button>
        </div>
      </div>
    </div>`;
  showMessages();
}
function sendMsg(){
  const txt = $('#chatInput').value.trim(); if(!txt) return;
  const msgs = loadStore('ehospital_msgs', []);
  msgs.push({from: state.user ? state.user.id : 'guest', text:txt, date:new Date().toLocaleTimeString()});
  saveStore('ehospital_msgs', msgs); $('#chatInput').value=''; showMessages();
  // simulated auto-response
  setTimeout(()=>{ 
    const msgs2 = loadStore('ehospital_msgs', []); 
    msgs2.push({
      from:'doctor_sim', 
      text:'شكراً لتواصلك — سيتم الرد لاحقًا (محاكاة).',
      date:new Date().toLocaleTimeString()
    }); 
    saveStore('ehospital_msgs', msgs2); 
    showMessages(); 
  }, 800);
}
function showMessages(){
  const msgs = loadStore('ehospital_msgs', []); 
  const el = $('#messages'); 
  if(!el) return;
  
  el.innerHTML = msgs.map(m=>`
    <div class="msg ${m.from==='guest' || m.from===state.user?.id ? 'me':'they'}">
      <div>${m.text}</div>
      <div class="msg-time">${m.date}</div>
    </div>
  `).join('');
  
  el.scrollTop = el.scrollHeight;
}

/* Doctor Views */
function renderDoctorDashboard(root){
  root.innerHTML = `
    <div class="card">
      <h2><span>📊</span>لوحة الطبيب — ${state.user.name}</h2>
      <p class="small">أدخل تقرير لمريض أو عرض مواعيد</p>
      
      <div class="cards-grid mt-2">
        <div class="service-card" onclick="navigateTo('addReport')">
          <div class="service-icon">➕</div>
          <div>إضافة تقرير</div>
        </div>
        <div class="service-card" onclick="navigateTo('doctorAppts')">
          <div class="service-icon">⏰</div>
          <div>عرض المواعيد</div>
        </div>
        <div class="service-card" onclick="navigateTo('manageFiles')">
          <div class="service-icon">📂</div>
          <div>ملفات المرضى</div>
        </div>
        <div class="service-card" onclick="navigateTo('chat')">
          <div class="service-icon">💬</div>
          <div>المراسلة</div>
        </div>
      </div>
    </div>`;
}
function renderDoctorAppointments(root){
  const list = DB.appointments || [];
  root.innerHTML = `
    <div class="card">
      <h2><span>⏰</span>مواعيد المرضى</h2>
      ${list.length ? `
        <ul class="list">
          ${list.map(a=>`
            <li>
              ${a.date} ${a.time} — مريض: ${a.patient} — ${a.specialty}
              <button class="ghost" onclick="openPatient('${a.patient}')">عرض ملف</button>
            </li>
          `).join('')}
        </ul>
      `:'<div class="small">لا توجد مواعيد</div>'}
    </div>`;
}
function openPatient(pid){
  setUser(DB.users[state.user.id]); // keep doctor logged
  alert('فتح ملف المريض (محاكاة) — id: ' + pid);
}

/* Doctor add report */
function renderAddReport(root){
  root.innerHTML = `
    <div class="card">
      <h2><span>➕</span>إضافة تقرير لمريض</h2>
      
      <div class="form-group">
        <label class="form-label">رقم المريض</label>
        <input id="rPatient" placeholder="رقم المريض" />
      </div>
      
      <div class="form-group">
        <label class="form-label">اسم الطبيب</label>
        <input id="rDocName" placeholder="اسم الطبيب" value="${state.user.name}" />
      </div>
      
      <div class="form-group">
        <label class="form-label">التقرير</label>
        <textarea id="rText" placeholder="اكتب التقرير" rows="4"></textarea>
      </div>
      
      <div class="form-group">
        <label class="form-label">المرفقات (اختياري)</label>
        <input type="file" id="rFiles" multiple />
      </div>
      
      <div class="actions">
        <button class="primary" onclick="submitReport()">أضف التقرير</button>
      </div>
      
      <p id="rMsg" class="small mt-1"></p>
    </div>`;
}
function submitReport(){
  const pid = $('#rPatient').value.trim(); 
  const doc = $('#rDocName').value.trim(); 
  const txt = $('#rText').value.trim();
  
  if(!pid||!txt){ $('#rMsg').textContent='أدخل رقم المريض والنص'; return; }
  if(!DB.users[pid]){ $('#rMsg').textContent='المريض غير موجود في النظام'; return; }
  
  const filesInp = $('#rFiles'); 
  const filePromises = [];
  
  for(const f of filesInp.files){
    filePromises.push(new Promise(res=>{
      const r = new FileReader(); 
      r.onload = e=> res({name:f.name, data:e.target.result}); 
      r.readAsDataURL(f);
    }));
  }
  
  Promise.all(filePromises).then(files=>{
    const report = { 
      doctor: doc, 
      date: new Date().toLocaleDateString(), 
      text: txt, 
      files: files.length ? files : undefined
    };
    
    DB.users[pid].reports = DB.users[pid].reports || []; 
    DB.users[pid].reports.unshift(report);
    saveDB();
    
    pushNotif(`تم إضافة تقرير جديد للمريض ${pid} بواسطة ${doc}`);
    $('#rMsg').textContent = '✅ تم إضافة التقرير';
    
    // Clear form
    $('#rPatient').value = '';
    $('#rText').value = '';
    $('#rFiles').value = '';
  });
}

/* Manage Files (Doctor) */
function renderManageFiles(root){
  root.innerHTML = `
    <div class="card">
      <h2><span>📂</span>ملفات المرضى</h2>
      <p class="small">عرض ملفات المرضى وتحميلها</p>
      
      <div id="allFiles" class="mt-2"></div>
    </div>`;
  
  const out = [];
  for(const uid in DB.users){
    const user = DB.users[uid];
    if(user.files && user.files.length){
      out.push(`
        <div class="card mt-1">
          <div class="small">مريض: ${uid} - ${user.name}</div>
          <div class="mt-1">
            ${user.files.map(f=>`
              <div class="flexrow mt-1">
                <span>${f.name}</span>
                <a href="${f.data}" download="${f.name}" class="primary" style="padding:4px 8px">تحميل</a>
              </div>
            `).join('')}
          </div>
        </div>
      `);
    }
  }
  
  $('#allFiles').innerHTML = out.length ? out.join('') : '<div class="small">لا توجد ملفات للعرض</div>';
}

/* Admin (simple) */
function renderAdmin(root){
  root.innerHTML = `
    <div class="card">
      <h2><span>⚙️</span>لوحة الإدارة (محدودة)</h2>
      <p class="small">قائمة المستخدمين والمواعيد</p>
      
      <div class="mt-2">
        <button class="primary" onclick="renderAdminUsers()">عرض المستخدمين</button>
        <button class="ghost" onclick="renderAdminStats()">عرض الإحصائيات</button>
      </div>
      
      <div id="adminArea" class="mt-2"></div>
    </div>`;
}
function renderAdminUsers(){
  const area = $('#adminArea'); 
  area.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>المعرف</th>
          <th>الاسم</th>
          <th>الدور</th>
          <th>م#مواعيد</th>
        </tr>
      </thead>
      <tbody>
        ${Object.values(DB.users).map(u=>`
          <tr>
            <td>${u.id}</td>
            <td>${u.name}</td>
            <td>${u.role}</td>
            <td>${(u.appointments||[]).length}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>`;
}
function renderAdminStats(){
  const area = $('#adminArea');
  const patientCount = Object.values(DB.users).filter(u => u.role === 'patient').length;
  const doctorCount = Object.values(DB.users).filter(u => u.role === 'doctor').length;
  const appointmentCount = DB.appointments ? DB.appointments.length : 0;
  
  area.innerHTML = `
    <div class="grid3">
      <div class="stat-card">
        <div class="small">عدد المرضى</div>
        <div class="stat-number">${patientCount}</div>
      </div>
      <div class="stat-card">
        <div class="small">عدد الأطباء</div>
        <div class="stat-number">${doctorCount}</div>
      </div>
      <div class="stat-card">
        <div class="small">عدد المواعيد</div>
        <div class="stat-number">${appointmentCount}</div>
      </div>
    </div>`;
}

/* ======= Search doctors ======= */
$('#searchDoc').addEventListener('input', e=>{
  const q = e.target.value.trim();
  const res = state.doctors.filter(d=>d.name.includes(q) || d.specialty.includes(q));
  $('#searchResults').innerHTML = res.map(d=>`
    <div class="card mt-1">
      <div class="flexrow">
        <div>
          <div>${d.name}</div>
          <div class="small">${d.specialty}</div>
        </div>
        <button class="primary" onclick="alert('حجز مع ${d.name} (محاكاة)')">
          احجز
        </button>
      </div>
    </div>
  `).join('') || '<div class="small">لا توجد نتائج</div>';
});

/* ======= Theme, Demo users, Logout, Notif ======= */
let dark = false;
$('#themeToggle').onclick = ()=>{
  dark = !dark; 
  document.documentElement.setAttribute('data-theme', dark ? 'dark':'');
  $('#themeToggle').textContent = dark ? '☀️' : '🌙';
};
$('#demoPatient').onclick = ()=>{ // create demo patient
  const id = 'P001'; 
  DB.users[id] = DB.users[id] || {id, name:'يوسف محمد', role:'patient', appointments:[], files:[], reports:[], cart:[]}; 
  saveDB(); 
  setUser(DB.users[id]); 
  navigateTo('patientDashboard');
};
$('#demoDoctor').onclick = ()=>{ 
  const id='D100'; 
  DB.users[id] = DB.users[id] || {id,name:'د. أحمد علي',role:'doctor', files:[], appointments:[], reports:[]}; 
  saveDB(); 
  setUser(DB.users[id]); 
  navigateTo('doctorDashboard'); 
};
$('#logoutBtn').onclick = ()=>{ 
  setUser(null); 
  navigateTo('home'); 
};ؤ

/* ======= Init: set guest UI and load notifications ======= */
setUser(null);
updateNotifUI();

/* Expose some functions for inline html buttons */
window.navigateTo = navigateTo;
window.doLoginPatient = doLoginPatient;
window.doLoginDoctor = doLoginDoctor;
window.submitBooking = submitBooking;
window.cancelAppointment = cancelAppointment;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.checkout = checkout;
window.uploadFiles = uploadFiles;
window.submitReport = submitReport;
window.openPatient = openPatient;
window.pushNotif = pushNotif;