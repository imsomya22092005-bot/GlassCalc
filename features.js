// GlassCalc feature modules: solver, graph, converter, voice and programmer tools.
// Function wheel opens each tool in a focused overlay workspace.
const wheel=document.querySelector(".function-wheel"),wheelCore=document.querySelector(".wheel-core");
wheelCore.addEventListener("click",()=>{const open=wheel.classList.toggle("open");wheelCore.setAttribute("aria-expanded",String(open));wheelCore.setAttribute("aria-label",open?"Close function wheel":"Open function wheel");});
function closeToolPanels(){document.querySelectorAll(".feature-panel").forEach(panel=>panel.classList.remove("active"));wheel.classList.remove("open");wheelCore.setAttribute("aria-expanded","false");}
document.querySelectorAll(".wheel-tool").forEach(tool=>tool.addEventListener("click",()=>{
 document.querySelectorAll(".feature-panel").forEach(panel=>panel.classList.toggle("active",panel.id===tool.dataset.wheelPanel));
 wheel.classList.remove("open");wheelCore.setAttribute("aria-expanded","false");
}));
document.querySelectorAll(".feature-panel").forEach(panel=>{const heading=panel.querySelector(".feature-heading");if(heading){const close=document.createElement("button");close.className="panel-close";close.type="button";close.textContent="×";close.setAttribute("aria-label","Close tool");close.addEventListener("click",closeToolPanels);heading.append(close);}});
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeToolPanels();});
document.getElementById("open-history-focus").addEventListener("click",()=>{closeToolPanels();document.querySelector(".history").scrollIntoView({behavior:"smooth",block:"center"});});
document.querySelectorAll(".feature-tab").forEach(tab=>tab.addEventListener("click",()=>{document.querySelectorAll(".feature-panel").forEach(panel=>panel.classList.toggle("active",panel.id===tab.dataset.panel));}));

// Step-by-step arithmetic explainer. Applies operator precedence for basic arithmetic.
function buildSteps(source){
  const tokens=source.match(/\d+(?:\.\d+)?|[()+\-*/%]/g);
  if(!tokens||tokens.join("")!==source.replace(/\s+/g,"")) throw new Error("Step solver currently explains basic arithmetic with numbers and + − × ÷ %.");
  let parts=tokens.slice(),steps=[];
  const calculateAt=(index)=>{
    const a=Number(parts[index-1]),b=Number(parts[index+1]),op=parts[index];
    if(!Number.isFinite(a)||!Number.isFinite(b))throw new Error("Please check the expression.");
    if((op==="/"||op==="%")&&b===0)throw new Error("Cannot divide by zero.");
    const value=op==="+"?a+b:op==="-"?a-b:op==="*"?a*b:op==="/"?a/b:a%b;
    parts.splice(index-1,3,String(Number(value.toPrecision(11))));
    steps.push(parts.join(" "));
  };
  // Parentheses are reduced from the innermost group outward.
  let guard=0;
  while(parts.includes("(")&&guard++<30){
    const close=parts.indexOf(")"),open=parts.lastIndexOf("(",close);
    if(open<0||close<0)throw new Error("Mismatched parentheses.");
    const inner=parts.slice(open+1,close);
    if(inner.some(x=>x==="("||x===")"))throw new Error("Nested groups are not supported in the explainer yet.");
    const old=parts;parts=inner;
    reduceFlat();
    const value=parts[0];parts=old;parts.splice(open,close-open+1,value);
    steps.push(parts.join(" "));
  }
  if(parts.includes("(")||parts.includes(")"))throw new Error("Mismatched parentheses.");
  reduceFlat();
  function reduceFlat(){
    for(let i=1;i<parts.length-1;){
      if(["*","/","%"].includes(parts[i]))calculateAt(i);else i+=2;
    }
    for(let i=1;i<parts.length-1;){
      if(["+","-"].includes(parts[i]))calculateAt(i);else i+=2;
    }
  }
  if(parts.length!==1||!Number.isFinite(Number(parts[0])))throw new Error("Could not explain this expression.");
  return steps.length?steps:[parts[0]];
}
document.getElementById("solve-steps").addEventListener("click",()=>{
  const out=document.getElementById("steps-output");out.replaceChildren();
  try{
    const source=expression.trim();if(!source)throw new Error("Enter a calculation in the main calculator first.");
    const steps=buildSteps(source);
    const add=(label,value)=>{const div=document.createElement("div");div.className="step-line";const strong=document.createElement("strong");strong.textContent=label;const span=document.createElement("span");span.textContent=value;div.append(strong,span);out.append(div);};
    add("START",source);
    steps.forEach((step,index)=>add("STEP "+(index+1),step));
    add("FINAL ANSWER",formatNumber(evaluateExpression(source)));
  }catch(error){const p=document.createElement("p");p.className="muted-placeholder";p.textContent=error.message;out.append(p);}
});

// Interactive function plotter. The existing safe parser evaluates each sampled x value.
const graphCanvas=document.getElementById("function-graph"),graphCtx=graphCanvas.getContext("2d");
function drawFunction(){
  const input=document.getElementById("graph-expression").value.trim();
  // Accept common classroom notation as well as calculator-style function calls.
  const raw=input
    .replace(/\|([^|]+)\|/g,"abs($1)")
    .replace(/\bmodulus\s*\(?\s*x\s*\)?/gi,"abs(x)")
    .replace(/\bmod\s*\(?\s*x\s*\)?/gi,"abs(x)")
    .replace(/\blog\s*x\b/gi,"log(x)")
    .replace(/\bln\s*x\b/gi,"ln(x)");
  const range=Number(document.getElementById("graph-range").value);
  const w=graphCanvas.width,h=graphCanvas.height,cx=w/2,cy=h/2,scaleX=w/(range*2),scaleY=h/(range*2);
  graphCtx.clearRect(0,0,w,h);graphCtx.fillStyle="rgba(255,255,255,.08)";graphCtx.fillRect(0,0,w,h);
  graphCtx.strokeStyle="rgba(120,115,160,.22)";graphCtx.lineWidth=1;
  for(let x=0;x<=w;x+=w/20){graphCtx.beginPath();graphCtx.moveTo(x,0);graphCtx.lineTo(x,h);graphCtx.stroke();}
  for(let y=0;y<=h;y+=h/12){graphCtx.beginPath();graphCtx.moveTo(0,y);graphCtx.lineTo(w,y);graphCtx.stroke();}
  graphCtx.strokeStyle="rgba(95,90,140,.75)";graphCtx.lineWidth=2;
  graphCtx.beginPath();graphCtx.moveTo(0,cy);graphCtx.lineTo(w,cy);graphCtx.moveTo(cx,0);graphCtx.lineTo(cx,h);graphCtx.stroke();
  graphCtx.fillStyle="#7771d9";graphCtx.font="12px sans-serif";graphCtx.fillText("x",w-18,cy-9);graphCtx.fillText("y",cx+9,14);
  try{
    if(!raw||!/^[0-9xX+\-*/%^().\s,a-z]+$/i.test(raw))throw new Error("Use a function such as x^2, sin(x), or 2*x+1.");
    graphCtx.strokeStyle="#7771d9";graphCtx.lineWidth=3;graphCtx.beginPath();let drawing=false;
    for(let px=0;px<=w;px+=2){
      const x=(px-cx)/scaleX;
      const substituted=raw.replace(/\bx\b/gi,"("+x+")");
      const y=evaluateExpression(substituted);
      const py=cy-y*scaleY;
      if(!Number.isFinite(py)||Math.abs(py)>h*3){drawing=false;continue;}
      if(!drawing){graphCtx.moveTo(px,py);drawing=true;}else graphCtx.lineTo(px,py);
    }
    graphCtx.stroke();document.getElementById("graph-status").textContent="Plotted y = "+raw+" over x = −"+range+" to "+range+".";
  }catch(error){document.getElementById("graph-status").textContent=error.message;}
}
document.getElementById("draw-graph").addEventListener("click",drawFunction);
drawFunction();

// Unit conversion tables use SI-based factors.
const unitSets={
 length:{m:1,km:1000,cm:.01,mm:.001,mi:1609.344,yd:.9144,ft:.3048,in:.0254},
 weight:{kg:1,g:.001,mg:.000001,lb:.45359237,oz:.028349523125,ton:1000},
 speed:{"m/s":1,"km/h":1/3.6,mph:.44704,"ft/s":.3048},
 area:{"m²":1,"km²":1e6,"cm²":.0001,"ft²":.09290304,"acre":4046.8564224,"hectare":10000},
 data:{B:1,KB:1000,MB:1e6,GB:1e9,TB:1e12,KiB:1024,MiB:1048576,GiB:1073741824}
};
const category=document.getElementById("unit-category"),from=document.getElementById("unit-from"),to=document.getElementById("unit-to");
function fillUnits(){
  const kind=category.value;let units=kind==="temperature"?["°C","°F","K"]:Object.keys(unitSets[kind]);
  [from,to].forEach(select=>{select.replaceChildren();units.forEach(unit=>{const option=document.createElement("option");option.value=unit;option.textContent=unit;select.append(option);});});
  if(kind==="length"){from.value="km";to.value="m";}
  if(kind==="weight"){from.value="kg";to.value="g";}
  if(kind==="temperature"){from.value="°C";to.value="°F";}
  updateConversion();
}
function convertTemperature(value,a,b){
  const c=a==="°C"?value:a==="°F"?(value-32)*5/9:value-273.15;
  return b==="°C"?c:b==="°F"?c*9/5+32:c+273.15;
}
function updateConversion(){
  const value=Number(document.getElementById("unit-value").value),kind=category.value,a=from.value,b=to.value;
  if(!Number.isFinite(value))return;
  const result=kind==="temperature"?convertTemperature(value,a,b):value*unitSets[kind][a]/unitSets[kind][b];
  document.getElementById("converter-formula").textContent=value+" "+a+" =";
  document.getElementById("converter-output").textContent=Number(result.toPrecision(10))+" "+b;
}
category.addEventListener("change",fillUnits);
["unit-value"].forEach(id=>document.getElementById(id).addEventListener("input",updateConversion));
from.addEventListener("change",updateConversion);to.addEventListener("change",updateConversion);fillUnits();

// Speech recognition: convert common spoken operator words to a calculator expression.
document.getElementById("voice-start").addEventListener("click",()=>{
  const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
  const output=document.getElementById("voice-transcript");
  if(!Recognition){output.textContent="Voice recognition is not supported in this browser. Try a recent Chrome or Edge browser.";return;}
  const recognition=new Recognition();recognition.lang="en-IN";recognition.interimResults=false;recognition.maxAlternatives=1;
  output.textContent="Listening…";
  recognition.onresult=event=>{
    const spoken=event.results[0][0].transcript.toLowerCase();
    let parsed=spoken.replace(/multiplied by|times|multiply(?:ied)?/g," * ").replace(/divided by|divide(?:d)?/g," / ").replace(/plus|added to/g," + ").replace(/minus|subtract(?:ed)?/g," - ").replace(/modulo|mod/g," % ").replace(/point/g,".");
    parsed=parsed.replace(/[^0-9.+\-*/%()\s]/g," ").replace(/\s+/g," ").trim();
    output.textContent="Heard: “"+spoken+"” → "+(parsed||"Could not recognise an expression");
    if(parsed){expression=parsed;justCalculated=false;updateDisplay();document.querySelector(".calculator").scrollIntoView({behavior:"smooth",block:"center"});}
  };
  recognition.onerror=event=>output.textContent="Voice input error: "+event.error+". Check microphone permission.";
  recognition.onend=()=>document.getElementById("voice-start").textContent="Start listening";
  recognition.start();document.getElementById("voice-start").textContent="Listening…";
});

// Programmer mode: signed 32-bit bitwise operations and base representations.
function updateProgrammer(){
  const raw=Number(document.getElementById("programmer-value").value);
  const second=Number(document.getElementById("bitwise-second").value);
  const op=document.getElementById("bitwise-operation").value;
  const value=Number.isFinite(raw)?Math.trunc(raw):0,b=Number.isFinite(second)?Math.trunc(second):0;
  let result=value;
  if(op==="and")result=value&b;if(op==="or")result=value|b;if(op==="xor")result=value^b;
  if(op==="not")result=~value;if(op==="left")result=value<<b;if(op==="right")result=value>>b;
  document.getElementById("base-binary").textContent=(result>>>0).toString(2).padStart(8,"0");
  document.getElementById("base-octal").textContent=(result>>>0).toString(8);
  document.getElementById("base-decimal").textContent=String(result);
  document.getElementById("base-hex").textContent=(result>>>0).toString(16).toUpperCase();
  document.getElementById("bitwise-result").textContent=op==="none"?"Showing the input value in four number systems.":"Result: "+result+" (32-bit signed integer).";
  document.getElementById("bitwise-second-wrap").style.display=op==="not"?"none":"grid";
}
["programmer-value","bitwise-second","bitwise-operation"].forEach(id=>document.getElementById(id).addEventListener("input",updateProgrammer));
document.getElementById("bitwise-operation").addEventListener("change",updateProgrammer);updateProgrammer();

// Enhanced searchable/favouritable/renamable history and CSV export.
const originalRenderHistory=renderHistory;
renderHistory=function(){
  historyCount.textContent=history.length;historyList.replaceChildren();
  const query=(document.getElementById("history-search")?.value||"").toLowerCase();
  const visible=history.filter(item=>(item.source+" "+item.answer+" "+(item.name||"")).toLowerCase().includes(query));
  if(!visible.length){const empty=document.createElement("div");empty.className="empty-history";empty.textContent=history.length?"No matching calculations.":"Your calculations will show up here.";historyList.append(empty);return;}
  visible.forEach(item=>{
    const row=document.createElement("article");row.className="history-item";
    const source=document.createElement("div");source.className="history-expression";source.textContent=item.name||pretty(item.source);
    const resultRow=document.createElement("div");resultRow.className="history-result";
    const answer=document.createElement("span");answer.textContent=item.answer;
    const actions=document.createElement("div");actions.className="history-actions";
    const makeButton=(label,title,handler)=>{const button=document.createElement("button");button.className="history-use";button.type="button";button.textContent=label;button.title=title;button.addEventListener("click",handler);return button;};
    actions.append(makeButton(item.favorite?"★":"☆","Favourite",()=>{item.favorite=!item.favorite;saveHistory();renderHistory();}));
    actions.append(makeButton("RENAME","Rename",()=>{const name=prompt("Name this calculation:",item.name||item.source);if(name!==null){item.name=name.trim();saveHistory();renderHistory();}}));
    actions.append(makeButton("USE ↗","Reuse result",()=>{expression=item.answer;justCalculated=false;updateDisplay();}));
    resultRow.append(answer,actions);row.append(source,resultRow);historyList.append(row);
  });
};
function saveHistory(){try{localStorage.setItem("glasscalc-history",JSON.stringify(history));}catch{}}
document.getElementById("history-search").addEventListener("input",renderHistory);
document.getElementById("export-history").addEventListener("click",()=>{
  const quote=value=>'"'+String(value??"").replace(/"/g,'""')+'"';
  const csv=["Name,Expression,Result,Favourite",...history.map(item=>[item.name||"",item.source,item.answer,item.favorite?"Yes":"No"].map(quote).join(","))].join("\n");
  const blob=new Blob([csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob);
  const link=document.createElement("a");link.href=url;link.download="glasscalc-history.csv";link.click();URL.revokeObjectURL(url);
});
