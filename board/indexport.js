/* Induction export for the site team: one PDF per induction (the same record the
   board shows when you open a worker), a register PDF and CSV, all in one zip.
   Loaded only when EXPORT is pressed. Everything is built in this browser from
   the signed-in team session - nothing is sent anywhere else. */
(function(){
var ACK=["Shown and given the opportunity to read the Health & Safety Policy and other policies", "Shown and given the opportunity to read the Site Rules", "Given the opportunity to read Construction Health and Safety Plan and Risk Register", "Informed of the method of reporting an incident or a hazard on site", "Informed of the health and safety consultation arrangements", "Informed of the Dispute Resolution Process", "Informed of the location and access to Legislation, Standards and Codes of Practice", "Informed of the safety representatives on site (if applicable)", "Informed of the Daily Sign in Procedure", "Informed of the emergency and evacuation procedures", "Informed of the site notice board and your requirement to read the information on the board", "Informed of the common use plant on site: scaffolding & personnel hoist", "Advised of the opportunity to participate in Site Inspections and Audits (all workers)", "Advised of the location of the amenities on site", "Advised of Elise Constructions management on site", "Informed of the safe access and egress paths on site", "Informed of the location of the powerlines and other exclusion zones on and around site", "Informed of the first aiders on site and the location of the first aid facilities", "Informed of the fitness for work requirements", "Informed of the alcohol and drugs policy", "Informed of the smoking policy", "Informed of the use & storage of hazardous substances and the location of safety data sheets", "Informed of the location of power and water on site", "Informed of your requirement for daily housekeeping", "Informed of the site & task specific P.P.E requirements", "Informed of the use of mobile plant and the requirement for exclusion zones", "Informed of the young worker policy", "Informed of the requirement to work within the controls of a Safe Work Method Statement", "Informed of the requirement for a hot works permit", "Informed of the tower crane safe lifting procedures", "Informed of the requirements when using temporary power", "Informed of the requirements to control respirable crystalline silica"];
var TK={whitecard:"White card",hrwl:"High risk work licence",plant:"Plant licence / VOC",trade:"Trade licence",activity:"Activity-based competency",firstaid:"First aid",other:"Other licence"};
var MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function p2(n){return (n<10?"0":"")+n;}
function D(s){if(!s)return "";var d=new Date(String(s).length===10?s+"T12:00:00":s);return d.getDate()+" "+MON[d.getMonth()]+" "+d.getFullYear();}
function DT(s){if(!s)return "";var d=new Date(s);return D(s)+" "+p2(d.getHours())+":"+p2(d.getMinutes());}
function today(){var d=new Date();return d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());}
function no(n){return "IND-"+(n<100?(n<10?"00":"0"):"")+n;}
/* the built-in PDF font is Latin-1: keep what it can draw, swap the rest */
function T(s){return String(s==null?"":s).replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,"-").replace(/…/g,"...").replace(/[^\x09\x0a\x20-\x7e\xa0-\xff]/g,"?");}
function fname(s){return T(s).replace(/[\\\/:*?"<>|]+/g," ").replace(/\s+/g," ").trim().slice(0,70);}
function YN(b,note){return b==null?"-":b?"YES"+(note?" - "+note:""):"No";}
function state(w){return w.status==="approved"&&w.expires&&w.expires<today()?"expired":w.status;}
var ST={pending:"WAITING FOR APPROVAL",approved:"APPROVED",rejected:"NOT APPROVED",expired:"EXPIRED"};
function imgSize(src){return new Promise(function(res){var i=new Image();i.onload=function(){res([i.naturalWidth||1,i.naturalHeight||1]);};i.onerror=function(){res(null);};i.src=src;});}

function Doc(landscape){
  var doc=new window.jspdf.jsPDF({unit:"mm",format:"a4",orientation:landscape?"landscape":"portrait",compress:true});
  var W=doc.internal.pageSize.getWidth(),H=doc.internal.pageSize.getHeight(),M=14,y=M;
  var me={doc:doc,W:W,H:H,M:M,
    get y(){return y;},set y(v){y=v;},
    need:function(h){if(y+h>H-16){doc.addPage();y=M;return true;}return false;},
    h2:function(t){me.need(16);y+=3;doc.setFont("helvetica","bold");doc.setFontSize(10.5);doc.setTextColor(20);t=T(t).toUpperCase();doc.text(t,M,y);doc.setLineWidth(0.3);doc.setDrawColor(20);doc.line(M,y+1,M+doc.getTextWidth(t),y+1);y+=6.5;},
    kv:function(k,v,w){v=T(v);if(!v)return;w=w||W-2*M;doc.setFontSize(9.5);doc.setFont("helvetica","normal");var L=doc.splitTextToSize(v,w-48);me.need(L.length*4.4+1.5);doc.setTextColor(95);doc.text(T(k),M,y);doc.setTextColor(20);doc.text(L,M+48,y);y+=L.length*4.4+1.5;},
    p:function(t,w,size){doc.setFontSize(size||9.5);doc.setFont("helvetica","normal");doc.setTextColor(20);var L=doc.splitTextToSize(T(t),w||W-2*M);me.need(L.length*4.4+1);doc.text(L,M,y);y+=L.length*4.4+1.5;},
    foot:function(left){var n=doc.getNumberOfPages();for(var i=1;i<=n;i++){doc.setPage(i);doc.setFont("helvetica","normal");doc.setFontSize(7.5);doc.setTextColor(120);doc.text(T(left),M,H-8);doc.text("Page "+i+" of "+n,W-M,H-8,{align:"right"});}}
  };
  return me;
}

async function record(w,U,coName){
  var d=Doc(),doc=d.doc,M=d.M,W=d.W,st=state(w),byId={},used={};
  U.forEach(function(x){byId[x.client_id]=x;});
  /* header */
  doc.setFillColor(28,30,24);doc.rect(0,0,W,24,"F");
  doc.setTextColor(255);doc.setFont("helvetica","bold");doc.setFontSize(15);doc.text("SITE INDUCTION RECORD",M,11);
  doc.setFont("helvetica","normal");doc.setFontSize(8.5);doc.text("ELISE CONSTRUCTIONS  |  ELISE, 3 TWENTY FIFTH AVENUE, PALM BEACH QLD",M,17.5);
  doc.setFont("helvetica","bold");doc.setFontSize(15);doc.text(no(w.ind_no),W-M,11,{align:"right"});
  doc.setFont("helvetica","normal");doc.setFontSize(8.5);doc.text(ST[st]||T(st).toUpperCase(),W-M,17.5,{align:"right"});
  d.y=33;
  var photo=U.filter(function(x){return x.label==="Photo of worker"&&/^image\//.test(x.mime);})[0],pw=0;
  if(photo){used[photo.client_id]=1;var s=await imgSize(photo.data);if(s){pw=34;var ph=Math.min(46,pw*s[1]/s[0]);pw=ph*s[0]/s[1];try{doc.addImage(photo.data,"JPEG",W-M-pw,29,pw,ph);}catch(e){pw=0;}}}
  var kw=W-2*M-(pw?pw+6:0);
  doc.setTextColor(20);doc.setFont("helvetica","bold");doc.setFontSize(17);doc.text(doc.splitTextToSize(T(w.name),kw)[0],M,d.y+2);d.y+=9;
  doc.setFont("helvetica","normal");doc.setFontSize(10.5);doc.text(T(coName(w.co))+(w.occupation?"  -  "+T(w.occupation):""),M,d.y);d.y+=7;
  d.kv("Induction number",no(w.ind_no),kw);
  d.kv("Inducted",DT(w.submitted_at),kw);
  d.kv("Status",(ST[st]||st)+(w.status==="approved"&&w.expires?" - valid until "+D(w.expires):""),kw);
  if(w.reviewed_at)d.kv(w.status==="rejected"?"Not approved by":"Approved by",(w.reviewed_by||"Elise")+" - "+DT(w.reviewed_at),kw);
  if(w.review_note)d.kv("Note",w.review_note,kw);
  if(pw)d.y=Math.max(d.y,29+48);
  d.h2("General information");
  d.kv("Mobile",w.phone);d.kv("Date of birth",D(w.dob));d.kv("Address",w.address);d.kv("Employer",w.employer);d.kv("Occupation",w.occupation);d.kv("Employment type",w.emp_type);
  d.kv("Driving to site",w.driving==null?"":(w.driving?"Yes":"No")+(w.rego?" - rego "+w.rego:""));
  d.h2("Emergency contact");
  d.kv("Name",w.em_name);d.kv("Mobile",w.em_phone);d.kv("Relationship",w.em_rel);
  d.h2("Health and fitness for work");
  d.kv("Medical conditions / allergies",YN(w.medical,w.medical_note));d.kv("Pre-existing injuries",YN(w.injury,w.injury_note));d.kv("Prescribed medications",YN(w.meds,w.meds_note));
  d.h2("Tickets and licences");
  var C=w.comps||[];
  if(!C.length)d.p("None recorded.");
  C.forEach(function(c){var ex=c.expiry&&c.expiry<today();d.kv(TK[c.cat]||c.cat,(c.name||"")+(c.number?" - "+c.number:"")+(c.expiry?" - "+(ex?"EXPIRED ":"exp ")+D(c.expiry):""));});
  d.h2("Acknowledgement of site induction");
  var A=w.ack||[];
  if(!A.length)d.p("No acknowledgement answers were recorded with this induction.");
  else{
    var bad=[];A.forEach(function(v,i){if(v!==true)bad.push(i+1);});
    d.p(bad.length?"Not answered Yes: item "+bad.join(", ")+".":"All "+A.length+" items answered Yes.");
    doc.setFontSize(8);
    A.forEach(function(v,i){var L=doc.splitTextToSize((i+1)+". "+T(ACK[i]||"Item "+(i+1)),W-2*M-16);d.need(L.length*3.5+1);doc.setFontSize(8);doc.setFont("helvetica","normal");doc.setTextColor(40);doc.text(L,M,d.y);doc.setFont("helvetica","bold");doc.setTextColor(v===true?20:170,v===true?20:0,v===true?20:0);doc.text(v===true?"YES":v===false?"NO":"-",W-M,d.y,{align:"right"});d.y+=L.length*3.5+1;});
  }
  if(w.docs_read&&w.docs_read.length)d.p("Opened "+w.docs_read.length+" induction pack file"+(w.docs_read.length>1?"s":"")+".");
  d.h2("Statement of acknowledgement - signed by inductee");
  d.need(40);
  d.p((w.signed_name||w.name)+" - "+DT(w.submitted_at));
  if(w.signature){var ss=await imgSize(w.signature);if(ss){var sw=70,sh=Math.min(32,sw*ss[1]/ss[0]);sw=sh*ss[0]/ss[1];try{doc.addImage(w.signature,"PNG",M,d.y,sw,sh);doc.setDrawColor(150);doc.setLineWidth(0.2);doc.rect(M,d.y,sw,sh);d.y+=sh+4;}catch(e){d.p("(signature could not be drawn)");}}}
  else d.p("(no signature on file)");
  /* photos of tickets and anything else uploaded */
  var imgs=[],pdfs=[];
  C.forEach(function(c){var x=byId[c.upload];if(x&&!used[x.client_id]){used[x.client_id]=1;(x.mime==="application/pdf"?pdfs:imgs).push(x);}});
  U.forEach(function(x){if(!used[x.client_id]){used[x.client_id]=1;(x.mime==="application/pdf"?pdfs:imgs).push(x);}});
  if(imgs.length||pdfs.length){
    doc.addPage();d.y=M;d.h2("Tickets, licences and documents provided");
    for(var i=0;i<imgs.length;i++){
      var x=imgs[i],sz=await imgSize(x.data);if(!sz){d.p((x.label||"Photo")+" - could not be drawn");continue;}
      var mw=W-2*M,mh=105,iw=mw,ih=iw*sz[1]/sz[0];if(ih>mh){ih=mh;iw=ih*sz[0]/sz[1];}
      d.need(ih+10);doc.setFont("helvetica","bold");doc.setFontSize(9);doc.setTextColor(20);doc.text(T(x.label||"Photo"),M,d.y);d.y+=2.5;
      try{doc.addImage(x.data,/png/i.test(x.mime)?"PNG":"JPEG",M,d.y,iw,ih);}catch(e){doc.setFont("helvetica","normal");doc.text("(could not be drawn)",M,d.y+5);}
      d.y+=ih+7;
    }
    pdfs.forEach(function(x){d.p((x.label||"Document")+" - provided as a PDF, saved beside this record in the Attachments folder.");});
  }
  d.foot("ELISE site induction record "+no(w.ind_no)+" - "+T(w.name)+" - printed "+D(today()));
  return {pdf:doc.output("arraybuffer"),pdfs:pdfs};
}

function register(rows,coName){
  var d=Doc(true),doc=d.doc,M=d.M,W=d.W;
  var cols=[["NO.",18],["NAME",46],["COMPANY",46],["OCCUPATION",38],["WHITE CARD",28],["INDUCTED",24],["VALID UNTIL",24],["STATUS",22],["APPROVED BY",0]];
  var used=0;cols.forEach(function(c){used+=c[1];});cols[cols.length-1][1]=W-2*M-used;
  function head(first){
    if(first){doc.setFont("helvetica","bold");doc.setFontSize(15);doc.setTextColor(20);doc.text("ELISE - SITE INDUCTION REGISTER",M,d.y+2);
      doc.setFont("helvetica","normal");doc.setFontSize(9);doc.text(rows.length+" inductions  |  printed "+D(today())+"  |  Elise Constructions, 3 Twenty Fifth Avenue, Palm Beach QLD",M,d.y+8);d.y+=14;}
    doc.setFillColor(225);doc.rect(M,d.y-4,W-2*M,6,"F");doc.setFont("helvetica","bold");doc.setFontSize(7.5);doc.setTextColor(20);
    var x=M+1;cols.forEach(function(c){doc.text(c[0],x,d.y);x+=c[1];});d.y+=5.5;
  }
  head(true);
  rows.forEach(function(w){
    var st=state(w),wc=(w.comps||[]).filter(function(c){return c.cat==="whitecard";})[0];
    var v=[no(w.ind_no),w.name,coName(w.co),w.occupation||"",w.white_card||(wc&&wc.number)||"",D(w.submitted_at),w.status==="approved"?D(w.expires):"",(ST[st]||st).replace("WAITING FOR APPROVAL","WAITING"),w.reviewed_by||""];
    doc.setFont("helvetica","normal");doc.setFontSize(8);
    var L=v.map(function(t,i){return doc.splitTextToSize(T(t),cols[i][1]-2);}),h=Math.max.apply(null,L.map(function(l){return l.length;}))*3.6+2.2;
    if(d.y+h>d.H-14){doc.addPage();d.y=M+2;head(false);doc.setFont("helvetica","normal");doc.setFontSize(8);}
    var x=M+1;doc.setTextColor(20);L.forEach(function(l,i){doc.text(l,x,d.y);x+=cols[i][1];});
    doc.setDrawColor(200);doc.setLineWidth(0.15);doc.line(M,d.y+h-3.2,W-M,d.y+h-3.2);d.y+=h;
  });
  d.foot("ELISE site induction register - printed "+D(today()));
  return doc.output("arraybuffer");
}
function csv(rows,coName){
  function q(v){v=v==null?"":String(v);return '"'+v.replace(/"/g,'""')+'"';}
  var H=["Induction no.","Name","Company","Employer","Occupation","Employment type","Mobile","White card no.","Tickets","Inducted","Valid until","Status","Approved by","Approved on","Record file"];
  return "﻿"+[H.map(q).join(",")].concat(rows.map(function(w){
    var st=state(w),wc=(w.comps||[]).filter(function(c){return c.cat==="whitecard";})[0];
    return [no(w.ind_no),w.name,coName(w.co),w.employer,w.occupation,w.emp_type,w.phone,w.white_card||(wc&&wc.number)||"",(w.comps||[]).map(function(c){return (TK[c.cat]||c.cat)+(c.name?": "+c.name:"")+(c.expiry?" (exp "+c.expiry+")":"");}).join("; "),
      (w.submitted_at||"").slice(0,10),w.status==="approved"?w.expires:"",(ST[st]||st),w.reviewed_by||"",(w.reviewed_at||"").slice(0,10),recName(w,coName)+".pdf"].map(q).join(",");
  })).join("\r\n");
}
function recName(w,coName){return fname(no(w.ind_no)+" - "+w.name+" - "+coName(w.co));}

window.eliseIndExport=async function(o){
  var say=o.progress||function(){},coName=o.coName||function(c){return c;};
  var r=await o.rest("site_worker?select=*&order=ind_no.asc&limit=5000");if(!r.ok)throw new Error("Couldn't read the inductions");
  var rows=await r.json();if(!rows.length)throw new Error("No inductions to export");
  var zip=new window.JSZip(),root="ELISE Inductions "+today()+"/",fails=[];
  for(var i=0;i<rows.length;i++){
    var w=rows[i];say((i+1)+" of "+rows.length);
    try{
      var u=await o.rest("site_upload?ref_type=eq.worker&ref_id=eq."+encodeURIComponent(w.client_id)+"&select=id,client_id,label,mime,data&order=at.asc");
      var U=u.ok?await u.json():[],out=await record(w,U,coName),nm=recName(w,coName);
      zip.file(root+"Induction records/"+nm+".pdf",out.pdf);
      out.pdfs.forEach(function(x,k){zip.file(root+"Induction records/Attachments/"+nm+" - "+fname(x.label||"document "+(k+1))+".pdf",String(x.data).split(",")[1]||"",{base64:true});});
    }catch(e){fails.push(no(w.ind_no));}
  }
  say("Register");
  zip.file(root+"ELISE Induction Register.pdf",register(rows,coName));
  zip.file(root+"ELISE Induction Register.csv",csv(rows,coName));
  var blob=await zip.generateAsync({type:"blob",compression:"STORE"});
  return {blob:blob,name:"ELISE Inductions "+today()+".zip",count:rows.length,fails:fails};
};
})();
