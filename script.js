
// Theme-matched feedback: lightweight toast notifications and a custom rename dialog.
function showGlassToast(message,type="info"){
  const stack=document.getElementById("glass-toast-stack");
  if(!stack)return;
  const toast=document.createElement("div");toast.className="glass-toast "+type;
  const icon=document.createElement("span");icon.className="glass-toast-icon";
  icon.textContent=type==="success"?"♡":type==="error"?"!":"✦";
  const text=document.createElement("span");text.className="glass-toast-message";text.textContent=message;
  const close=document.createElement("button");close.type="button";close.className="glass-toast-close";close.textContent="×";close.setAttribute("aria-label","Dismiss notification");
  close.addEventListener("click",()=>dismiss());
  toast.append(icon,text,close);stack.append(toast);
  let timer=setTimeout(dismiss,3400);
  function dismiss(){if(!toast.isConnected)return;clearTimeout(timer);toast.classList.add("toast-leave");setTimeout(()=>toast.remove(),240);}
}
function askGlassText(currentValue=""){
  return new Promise(resolve=>{
    const backdrop=document.getElementById("glass-dialog-backdrop"),input=document.getElementById("glass-dialog-input");
    const save=document.getElementById("glass-dialog-save"),cancel=document.getElementById("glass-dialog-cancel");
    if(!backdrop||!input){resolve(null);return;}
    input.value=currentValue;backdrop.classList.add("visible");backdrop.setAttribute("aria-hidden","false");
    const finish=value=>{backdrop.classList.remove("visible");backdrop.setAttribute("aria-hidden","true");save.removeEventListener("click",onSave);cancel.removeEventListener("click",onCancel);backdrop.removeEventListener("click",onBackdrop);document.removeEventListener("keydown",onKey);resolve(value);};
    const onSave=()=>finish(input.value.trim());const onCancel=()=>finish(null);
    const onBackdrop=e=>{if(e.target===backdrop)onCancel();};
    const onKey=e=>{if(e.key==="Escape")onCancel();if(e.key==="Enter")onSave();};
    save.addEventListener("click",onSave);cancel.addEventListener("click",onCancel);backdrop.addEventListener("click",onBackdrop);document.addEventListener("keydown",onKey);
    requestAnimationFrame(()=>{input.focus();input.select();});
  });
}

const expressionDisplay=document.getElementById("expression");
const resultDisplay=document.getElementById("result");
const keypad=document.getElementById("keypad");
const historyList=document.getElementById("history-list");
const historyCount=document.getElementById("history-count");
let expression="";
let justCalculated=false;
let history=[];
let memory=0;
let lastAnswer=0;
let isDegrees=true;
try {
  const saved = JSON.parse(localStorage.getItem("glasscalc-history") || "[]");
  history = Array.isArray(saved)
    ? saved.filter(item => item && typeof item.source === "string" && Number.isFinite(Number(item.answer))).slice(0, 30)
    : [];
  lastAnswer = history.length ? Number(history[0].answer) : 0;
} catch {
  history = [];
  lastAnswer = 0;
}

function formatNumber(value){
  if(!Number.isFinite(value)) throw new Error("Invalid result");
  if(Object.is(value,-0)) value=0;
  return Number.parseFloat(value.toPrecision(11)).toString();
}
function tokenize(input){
  const tokens=[];let i=0;
  while(i<input.length){
    const rest=input.slice(i);
    const space=rest.match(/^\s+/);if(space){i+=space[0].length;continue;}
    const num=rest.match(/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i);
    if(num){tokens.push({type:"number",value:Number(num[0])});i+=num[0].length;continue;}
    const word=rest.match(/^[a-z]+/i);
    if(word){tokens.push({type:"word",value:word[0].toLowerCase()});i+=word[0].length;continue;}
    const c=input[i];if("+-*/%^()!".includes(c)){tokens.push({type:c,value:c});i++;continue;}
    throw new Error("Invalid character");
  }
  return tokens;
}
function evaluateExpression(input){
  const tokens=tokenize(input);let pos=0;
  const peek=()=>tokens[pos];
  const take=(type)=>{if(!peek()||peek().type!==type)throw new Error("Incomplete expression");return tokens[pos++];};
  function primary(){
    const t=peek();if(!t)throw new Error("Incomplete expression");
    if(t.type==="number"){pos++;return t.value;}
    if(t.type==="("){pos++;const v=additive();take(")");return v;}
    if(t.type==="word"){
      pos++;if(t.value==="pi")return Math.PI;if(t.value==="e")return Math.E;if(t.value==="ans")return lastAnswer;
      if(!["sin","cos","tan","sqrt","log","ln","abs"].includes(t.value))throw new Error("Unknown function");
      take("(");const a=additive();take(")");
      const angle=isDegrees?a*Math.PI/180:a;
      const f={sin:()=>Math.sin(angle),cos:()=>Math.cos(angle),tan:()=>Math.tan(angle),sqrt:()=>Math.sqrt(a),log:()=>Math.log10(a),ln:()=>Math.log(a),abs:()=>Math.abs(a)};
      return f[t.value]();
    }
    if(t.type==="+"||t.type==="-"){pos++;const v=primary();return t.type==="-"?-v:v;}
    throw new Error("Invalid expression");
  }
  function postfix(){
    let v=primary();
    while(peek()&&peek().type==="!"){
      pos++;if(!Number.isInteger(v)||v<0||v>170)throw new Error("Factorial needs an integer from 0 to 170");
      let product=1;for(let n=2;n<=v;n++)product*=n;v=product;
    }
    return v;
  }
  function power(){let v=postfix();if(peek()&&peek().type==="^"){pos++;v=Math.pow(v,unary());}return v;}
  function unary(){if(peek()&&(peek().type==="+"||peek().type==="-")){const sign=tokens[pos++].type;const v=unary();return sign==="-"?-v:v;}return power();}
  function multiplicative(){
    let v=unary();
    while(peek()&&["*","/","%"].includes(peek().type)){
      const op=tokens[pos++].type;const r=unary();
      if((op==="/"||op==="%")&&r===0)throw new Error("Cannot divide by zero");
      if(op==="*")v*=r;if(op==="/")v/=r;if(op==="%")v%=r;
    }return v;
  }
  function additive(){
    let v=multiplicative();
    while(peek()&&(peek().type==="+"||peek().type==="-")){const op=tokens[pos++].type;const r=multiplicative();v=op==="+"?v+r:v-r;}
    return v;
  }
  const answer=additive();if(pos!==tokens.length)throw new Error("Incomplete expression");if(!Number.isFinite(answer))throw new Error("Invalid result");return answer;
}
function pretty(value){return value.replaceAll("*","×").replaceAll("/","÷").replaceAll("-","−").replaceAll("pi","π");}
function updateDisplay(){
  if (!expressionDisplay || !resultDisplay) return;
  expressionDisplay.textContent=expression?pretty(expression):"0";
  if(!expression){resultDisplay.textContent="0";return;}
  try{resultDisplay.textContent=formatNumber(evaluateExpression(expression));}
  catch{resultDisplay.textContent=" ";}
}
function insertValue(value){
  if(justCalculated&&(/[0-9.(a-z]/i.test(value)))expression="";
  justCalculated=false;expression+=value;updateDisplay();
}
function clearAll(){expression="";justCalculated=false;updateDisplay();const status=document.getElementById("display-status");if(status)status.textContent="● LIVE";}
function deleteLast(){if(justCalculated){clearAll();return;}expression=expression.slice(0,-1);updateDisplay();}
function renderHistory(){
  if (!historyList || !historyCount) return;
  historyCount.textContent=history.length;historyList.replaceChildren();
  if(!history.length){
    const empty=document.createElement("div");empty.className="empty-history";
    empty.innerHTML='<span class="empty-icon">↗</span><p>Your calculations will<br>show up here.</p><small>A little history goes a long way.</small>';
    historyList.append(empty);return;
  }
  history.forEach((item)=>{
    const row=document.createElement("article");row.className="history-item";
    const source=document.createElement("div");source.className="history-expression";source.textContent=pretty(item.source);
    const resultRow=document.createElement("div");resultRow.className="history-result";
    const answer=document.createElement("span");answer.textContent=item.answer;
    const use=document.createElement("button");use.className="history-use";use.type="button";use.textContent="USE ↗";
    use.addEventListener("click",()=>{expression=item.answer;justCalculated=false;updateDisplay();});
    resultRow.append(answer,use);row.append(source,resultRow);historyList.append(row);
  });
}
function calculate(){
  if(!expression.trim())return;
  try{
    const source=expression;const answer=formatNumber(evaluateExpression(source));
    history.unshift({source:source,answer:answer});history=history.slice(0,30);try{localStorage.setItem("glasscalc-history",JSON.stringify(history));}catch{}lastAnswer=Number(answer);renderHistory();
    expression=answer;justCalculated=true;expressionDisplay.textContent="RESULT";resultDisplay.textContent=answer;
    const status=document.getElementById("display-status");if(status)status.textContent="● COMPLETE";
  }catch(error){
    resultDisplay.textContent=error.message==="Cannot divide by zero"?"Cannot divide by zero":"Check expression";
    const status=document.getElementById("display-status");if(status)status.textContent="● CHECK INPUT";
    showGlassToast(error.message==="Cannot divide by zero"?"Oops! Division by zero isn’t allowed.":"That expression needs a little check.", "error");
  }
}
keypad?.addEventListener("click",(event)=>{
  const button=event.target.closest("button");if(!button)return;
  const action=button.dataset.action;const value=button.dataset.value;
  if(action==="insert")insertValue(value);
  if(action==="clear")clearAll();
  if(action==="delete")deleteLast();
  if(action==="calculate")calculate();
  if(action==="sign"&&expression){expression=expression.startsWith("-")?expression.slice(1):"-"+expression;justCalculated=false;updateDisplay();}
});
document.getElementById("clear-history").addEventListener("click",()=>{if(!history.length){showGlassToast("Your history is already clear.","info");return;}history=[];try{localStorage.removeItem("glasscalc-history");}catch{}renderHistory();showGlassToast("History cleared. A fresh start!","success");});
document.getElementById("theme-toggle").addEventListener("click",()=>{
  document.body.classList.toggle("dark-theme");
  const dark=document.body.classList.contains("dark-theme");
  const toggle=document.getElementById("theme-toggle");
  const themeMeta=document.querySelector('meta[name="theme-color"]');
  if(toggle)toggle.setAttribute("aria-label",dark?"Switch to light theme":"Switch to dark theme");
  if(themeMeta)themeMeta.content=dark?"#201b37":"#e9e8ff";
});
document.addEventListener("keydown",(event)=>{
  if(event.ctrlKey||event.metaKey||event.altKey)return;
  const target = event.target;
  const isTyping = target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
  if (isTyping) return;
  const key=event.key;
  if(/^[0-9.]$/.test(key))insertValue(key);
  else if(["+","-","*","%","^","(",")"].includes(key))insertValue(key);
  else if(key==="/"){event.preventDefault();insertValue("/");}
  else if(key==="Enter"||key==="="){event.preventDefault();calculate();}
  else if(key==="Backspace"){event.preventDefault();deleteLast();}
  else if(key==="Escape")clearAll();
});
renderHistory();updateDisplay();
document.getElementById("angle-toggle").addEventListener("click",()=>{isDegrees=!isDegrees;const mode=isDegrees?"DEG":"RAD";document.getElementById("angle-toggle").textContent=mode;document.getElementById("angle-toggle").setAttribute("aria-label","Angle mode: "+mode+". Click to switch.");updateDisplay();});
document.querySelectorAll("[data-memory]").forEach(button=>{button.addEventListener("click",()=>{const action=button.dataset.memory;if(action==="clear")memory=0;if(action==="recall"){insertValue(String(memory));return;}if(action==="add"||action==="subtract"){try{const value=expression?evaluateExpression(expression):Number(resultDisplay.textContent)||0;memory+=action==="add"?value:-value;}catch{document.getElementById("display-status").textContent="● CHECK INPUT";return;}}button.classList.add("memory-active");setTimeout(()=>button.classList.remove("memory-active"),450);});});
document.getElementById("copy-result").addEventListener("click",async()=>{let value=resultDisplay.textContent.trim();try{if(expression&&!justCalculated)value=formatNumber(evaluateExpression(expression));await navigator.clipboard.writeText(value);const button=document.getElementById("copy-result");button.textContent="COPIED";setTimeout(()=>button.textContent="COPY",1000);showGlassToast("Answer copied to clipboard!","success");}catch{document.getElementById("display-status").textContent="● COPY UNAVAILABLE";showGlassToast("Couldn’t copy just now. Try again.","error");}});
