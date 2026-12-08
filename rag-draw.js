(function(g){"use strict";
const NS="http://www.w3.org/2000/svg",safe=(s,n=70)=>String(s??"").slice(0,n),num=x=>Number.isFinite(+x)&&Math.abs(+x)<=1e9;
const definitions=[
["conv","/","التفاف وحركة المرشح",/padding|stride|kernel|convolut|conv2d|مرشح|التفاف|حشو|خطوه/],
["pool","/","التجميع",/pooling|تجميع/],
["activation","/","دوال التنشيط",/relu|sigmoid|tanh|تنشيط/],
["neuron","/","الخلية العصبية",/neuron|perceptron|خل[يى]ه عصبي|مجموع موزون/],
["dense","ann","طبقات الشبكة",/dense|ann|mlp|شبكه عصبيه اصطناعيه|شبكه عصبيه اماميه/],
["grad","rnn","تلاشي وانفجار التدرج",/vanishing|exploding|تلاشي|انفجار/],
["gd","ann","تحديث الأوزان",/gradient descent|learning rate|معدل التعلم|محسن|انحدار التدرج|انتشار خلفي|backpropagation/],
["rnn","rnn","انتقال الحالة عبر الزمن",/rnn|bptt|lstm|gru|حاله مخفيه|متكرره|عبر الزمن/],
["window","rnn","النافذة الزمنية",/sliding window|نافذه|time steps/],
["lag","rnn","الخصائص الزمنية",/rolling|lag|متوسط متحرك/],
["curve","/","منحنيات التدريب والتحقق",/overfitting|underfitting|early stopping|val.loss|train.loss|فرط التخصيص|نقص التخصيص|منحن|حقبه/],
["metrics","/","مصفوفة الالتباس",/precision|recall|accuracy|f1|confusion|التباس|استرجاع|دقه/],
["threshold","/","تغيير العتبة",/threshold|roc|auc|عتبه/],
["loss","/","مقاييس الخسارة",/mse|mae|rmse|خساره|مربع الخطا/],
["split","/","تقسيم البيانات",/split|تقسيم|train.*test|تسرب البيانات/],
["augment","cnn","زيادة البيانات",/augmentation|زياده البيانات|rotation|flip/],
["image","cnn","تمثيل الصورة",/rgb|grayscale|بكسل|رمادي|قنوات/],
["freeze","cnn","تجميد الطبقات",/fine.tuning|transfer learning|تجميد|نقل التعلم/],
["tfidf","nlp","أوزان TF-IDF",/tf.?idf|ندره المصطلح/],
["bow","nlp","حقيبة الكلمات",/bag of words|\bbow\b|countvectorizer|حقيبه الكلمات/],
["embed","nlp","تشابه المتجهات",/embedding|word2vec|cosine|تضمين|متجه/],
["fasttext","nlp","مقاطع FastText",/fasttext|subword/],
["text","nlp","معالجة النص",/token|stemming|lemma|stopword|تقطيع|تنظيف النص|معالجه النص/],
["fold","/","التحقق المتقاطع",/k.fold|cross.validation|طيات|تحقق متقاطع/],
["eda","/","تحليل البيانات",/eda|outlier|متوسط|وسيط|شاذ/],
["shape","/","أبعاد البيانات",/shape|ابعاد|reshape/]];
function select(q,subject){let s=StudyRAG.norm(q);let explicit=/(ارسم|رسم|رسوم|مخطط|متحرك|diagram|draw|plot|chart|visualiz|تصوير)/i.test(s);if(/residual|resnet|متبقي|مسار مختصر/.test(s))return {kind:"residual",explicit};if(/(بني[هة]|معماري[هة]|architecture|structure|طبقات|هيكل).*(cnn|التفاف)|cnn.*(بني[هة]|architecture|طبقات|هيكل)/.test(s))return {kind:"cnn",explicit};if(/(بني[هة]|معماري[هة]|architecture|هيكل).*(rnn|متكرره)/.test(s))return {kind:"rnn",explicit};let list=definitions.filter(x=>(x[1]==="/"||subject==="general"||x[1]===subject)&&x[3].test(s));let a=list[0];return a?{kind:a[0],explicit}:explicit?{kind:"flow",explicit}:null}
function el(tag,props={},txt){let e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(props))e.setAttribute(k,String(v));if(txt!==undefined)e.textContent=txt;return e}
function svg(w,h){return el("svg",{xmlns:NS,viewBox:"0 0 "+w+" "+h,role:"img",width:"100%","aria-label":"رسم تعليمي"})}
function line(s,x1,y1,x2,y2,arrow=false){let color="#64748b";s.append(el("line",{x1,y1,x2,y2,stroke:color,"stroke-width":2}));if(arrow){let a=Math.atan2(y2-y1,x2-x1),p1=[x2-9*Math.cos(a-.5),y2-9*Math.sin(a-.5)],p2=[x2-9*Math.cos(a+.5),y2-9*Math.sin(a+.5)];s.append(el("polygon",{points:[[x2,y2],p1,p2].map(p=>p.join(",")).join(" "),fill:color}))}}
function box(s,x,y,w,h,label,color="#0f766e"){s.append(el("rect",{x,y,width:w,height:h,rx:10,fill:color,stroke:"#cbd5e1","stroke-width":1}));let t=el("text",{x:x+w/2,y:y+h/2+4,"text-anchor":"middle",fill:"#fff","font-size":12,"font-family":"Tahoma,Arial,sans-serif"},safe(label,45));s.append(t)}
function label(s,x,y,t){s.append(el("text",{x,y,"text-anchor":"middle",fill:"#475569","font-size":12,"font-family":"Tahoma,Arial,sans-serif"},safe(t)))}
function flow(nodes){nodes=nodes.slice(0,8);let s=svg(640,100+Math.ceil(nodes.length/4)*72);for(let i=0;i<nodes.length;i++){let row=Math.floor(i/4),col=i%4,x=15+col*157,y=20+row*83;if(i&&col)line(s,x-23,y+25,x,y+25,true);if(i&&col===0){let prevX=15+3*157+65;line(s,prevX,y-33,prevX,y-13);line(s,prevX,y-13,x+65,y-13);line(s,x+65,y-13,x+65,y,true)}box(s,x,y,133,50,nodes[i],["#2563eb","#0f766e","#7c3aed","#b45309"][i%4])}return s}
function residual(){let s=svg(640,180);box(s,20,67,95,45,"x","#2563eb");box(s,180,67,140,45,"F(x)","#0f766e");box(s,390,67,80,45,"+","#7c3aed");box(s,525,67,95,45,"F(x) + x","#b45309");line(s,115,89,180,89,true);line(s,320,89,390,89,true);line(s,470,89,525,89,true);line(s,133,89,133,24);line(s,133,24,430,24);line(s,430,24,430,67,true);label(s,280,17,"Skip connection");return s}
function chart(spec){let a=spec.series.slice(0,3),n=Math.max(...a.map(x=>x.values.length)),values=a.flatMap(x=>x.values),lo=Math.min(0,...values),hi=Math.max(...values,lo+1e-6),s=svg(640,290),X=i=>55+i*550/Math.max(n-1,1),Y=v=>220-(v-lo)*175/(hi-lo),colors=["#2563eb","#d97706","#0f766e"];line(s,55,45,55,220);line(s,55,220,605,220);for(let i=0;i<5;i++){let v=lo+(hi-lo)*i/4,y=Y(v);s.append(el("line",{x1:55,x2:605,y1:y,y2:y,stroke:"#cbd5e1","stroke-dasharray":"3 4"}));label(s,28,y+4,Number(v.toPrecision(3)))}a.forEach((x,j)=>{s.append(el("polyline",{points:x.values.map((v,i)=>X(i)+","+Y(v)).join(" "),fill:"none",stroke:colors[j],"stroke-width":3}));x.values.forEach((v,i)=>s.append(el("circle",{cx:X(i),cy:Y(v),r:3,fill:colors[j]})));s.append(el("text",{x:80+j*185,y:258,fill:colors[j],"font-size":12},safe(x.name,22)))});label(s,320,280,"الخطوة / الحقبة");return s}
function custom(spec){if(!spec||typeof spec!=="object")return null;if(spec.type==="flow"&&Array.isArray(spec.nodes)&&spec.nodes.length>=2&&spec.nodes.length<=8&&spec.nodes.every(x=>typeof x==="string"))return flow(spec.nodes);if(spec.type==="line"&&Array.isArray(spec.series)&&spec.series.length>=1&&spec.series.length<=3&&spec.series.every(x=>typeof x.name==="string"&&Array.isArray(x.values)&&x.values.length>=2&&x.values.length<=40&&x.values.every(v=>typeof v==="number"&&num(v))))return chart(spec);return null}
function extract(text){let m=String(text).match(/(?:\x60{3}diagram\s*|\[DIAGRAM\]\s*)(\{[\s\S]*?\})(?:\s*\x60{3}|\s*\[\/DIAGRAM\])/i);if(!m)return {text};let spec;try{spec=JSON.parse(m[1])}catch(e){}return {text:text.replace(m[0],"").trim(),spec}}
function attach(b,q,rows,subject,force=false){let d=select(q,subject);if(!d&&!force)return false;if(!d)d={kind:"flow",explicit:true};let wrap=document.createElement("section");wrap.className="tutor-visual";let head=document.createElement("div");head.className="visual-head";let title=document.createElement("b");title.textContent="الرسم التعليمي";head.append(title);let body=document.createElement("div");body.className="visual-body";wrap.append(head,body);b.append(wrap);let c=typeof REVIEW_LABS!=="undefined"?REVIEW_LABS.configs[d.kind]:null,caption=document.createElement("p");caption.className="visual-caption";caption.textContent="مثال توضيحي مولد محليا، وليس رسما من صفحات المرجع.";
if(d.kind==="residual"){body.append(residual());caption.textContent="المسار المختصر ينقل x مباشرة إلى الجمع مع F(x)، بشرط توافق الأبعاد."}
else if(d.kind==="cnn"){body.append(flow(["Input","Conv2D","ReLU","MaxPooling","Flatten","Dense","Softmax"]));caption.textContent="مثال تعليمي على CNN للتصنيف متعدد الفئات؛ تختلف البنية حسب المهمة."}
else if(c){let chosen=rows.find(r=>r.lesson&&CURRICULUM[r.subject]?.lessons.some(l=>l.n===r.lesson));let lesson=chosen?CURRICULUM[chosen.subject].lessons.find(l=>l.n===chosen.lesson):CURRICULUM.ann.lessons[0];try{REVIEW_LABS.mount(body,d.kind,lesson);title.textContent=c.title}catch(e){body.replaceChildren(flow(["المدخل","المعالجة","الخرج"]));caption.textContent="تعذر تشغيل المحاكاة؛ هذا مخطط عام."}}
else{let chosen=rows.find(r=>r.lesson&&CURRICULUM[r.subject]?.lessons.some(l=>l.n===r.lesson)),l=chosen?CURRICULUM[chosen.subject].lessons.find(l=>l.n===chosen.lesson):null;if(!l){wrap.remove();return false}body.append(flow(l.flow?.length?l.flow:l.notes.slice(0,6).map(x=>x[0])));caption.textContent="مخطط محاور الدرس المسترجع، لا يمثل بالضرورة علاقة سببية."}
wrap.append(caption);let btn=document.createElement("button");btn.className="visual-btn";btn.textContent="حفظ الرسم SVG";btn.onclick=()=>{let s=body.querySelector("svg");if(!s){caption.textContent="هذه المحاكاة تستخدم عناصر HTML؛ يمكن حفظها بلقطة الشاشة.";return}let clone=s.cloneNode(true);clone.setAttribute("xmlns",NS);let blob=new Blob([new XMLSerializer().serializeToString(clone)],{type:"image/svg+xml"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="study-diagram.svg";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};head.append(btn);return true}
function attachCustom(b,spec){let s=custom(spec);if(!s)return false;let d=document.createElement("section");d.className="tutor-visual";let h=document.createElement("b");h.textContent="رسم مولد بحسب الإجابة";d.append(h,s);let p=document.createElement("p");p.className="visual-caption";p.textContent="رسم توضيحي مولد من النموذج، وليس نتيجة تدريب فعلية إلا إذا زودته بالبيانات.";d.append(p);b.append(d);return true}
g.TutorDraw={select,attach,custom,extract,attachCustom};
})(globalThis);