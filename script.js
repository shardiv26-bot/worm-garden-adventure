const LEVELS = {
 beginner:{label:"Beginner",worms:30,lives:7,scene:"beginner-scene",emoji:"👩‍🎓👨‍🎓🎒",message:"Your whole class is cheering for you! You can do it! 💗",questions:[
 ["Choose the correct sentence.","She goes to school every day.","She go to school every day.","She going to school every day.",0],
 ["What is the plural of 'child'?","Childs","Children","Childes",1],
 ["Choose the opposite of 'hot'.","Warm","Cold","Sunny",1],
 ["Fill in the blank: I ___ a student.","am","is","are",0],
 ["Which word is a noun?","Quickly","Beautiful","Teacher",2],
 ["Choose the correct article: ___ apple","A","An","The",1],
 ["What is the past tense of 'play'?","Played","Playing","Plays",0],
 ["Choose the correct pronoun: Ali is kind. ___ helps his friends.","She","He","They",1],
 ["Which word rhymes with 'cat'?","Cup","Hat","Sun",1],
 ["Choose the correct punctuation: What is your name___","?","!"," ,",0]
 ]},
 intermediate:{label:"Intermediate",worms:45,lives:5,scene:"intermediate-scene",emoji:"👩‍🏫📚",message:"Keep on rocking, my dear! Your teacher believes in you! 💙",questions:[
 ["Choose the correct form: They ___ playing outside.","is","are","am",1],
 ["Fill in the blank: She has lived here ___ 2020.","for","since","during",1],
 ["Choose the synonym of 'brave'.","Courageous","Careless","Afraid",0],
 ["Which sentence is in the past tense?","I eat rice.","I will eat rice.","I ate rice.",2],
 ["Choose the correct word: The puppy wagged ___ tail.","it's","its","it",1],
 ["What is the comparative form of 'good'?","Gooder","Best","Better",2],
 ["Choose the correct conjunction: I was tired, ___ I finished my homework.","but","because","or",0],
 ["Which is an adverb?","Carefully","Careful","Care",0],
 ["Fill in the blank: There are ___ books on the shelf.","much","many","any",1],
 ["Choose the correct sentence.","Neither of them are ready.","Neither of them is ready.","Neither them is ready.",1]
 ]},
 expert:{label:"Expert",worms:50,lives:3,scene:"expert-scene",emoji:"🧑‍💻🎮⚡",message:"Thunder challenge activated! Stay focused and show your skills! ⚡",questions:[
 ["Choose the correct sentence.","Had I known, I would have called you.","If I would know, I called you.","Had I knew, I will call you.",0],
 ["What does 'meticulous' mean?","Very careless","Extremely careful and precise","Loud and angry",1],
 ["Choose the correct word: The committee ___ reached its decision.","have","has","are",1],
 ["What is the meaning of 'reluctant'?","Unwilling or hesitant","Very excited","Completely certain",0],
 ["Choose the correct reported speech: He said, “I am tired.”","He said that he is tired.","He said that he was tired.","He says he had tired.",1],
 ["Read: 'Although the path was steep, Mira continued climbing.' Why did Mira continue?","She was determined despite the difficulty.","The path became flat.","She had lost her way.",0],
 ["Choose the best meaning of 'obsolete'.","Brand new","No longer in use","Very expensive",1],
 ["Which sentence uses a semicolon correctly?","I was late; because the bus broke down.","I was late; the bus had broken down.","I; was late the bus broke down.",1],
 ["Read: 'The tiny seed survived the drought and eventually bloomed.' What does this suggest?","It was resilient.","It was artificial.","It grew without water forever.",0],
 ["Choose the correct word: The results were different ___ our expectations.","to","from","with",1]
 ]}
};

const homeScreen=document.getElementById("homeScreen"), gameScreen=document.getElementById("gameScreen"), board=document.getElementById("wormBoard");
const quizModal=document.getElementById("quizModal"), endModal=document.getElementById("endModal");
let levelKey="beginner", worms=[], lives=7, stars=0, escaped=0, activeWorm=null, hintUsed=false, locked=false;
const colors=["🍓","🐛","🌱","🍏","🫛","🍬","🪱","🌈"];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function startGame(key){levelKey=key;const cfg=LEVELS[key];lives=cfg.lives;stars=0;escaped=0;hintUsed=false;locked=false;
 gameScreen.className="screen game-screen "+cfg.scene;homeScreen.classList.add("hidden");gameScreen.classList.remove("hidden");
 document.getElementById("sceneCharacter").textContent=cfg.emoji;document.getElementById("sceneLabel").textContent=cfg.label+" adventure";document.getElementById("sceneMessage").textContent=cfg.message;
 document.getElementById("boardTip").textContent=key==="expert"?"Watch the storm. Trust your English!":"Tap a worm to help it escape!";
 makeWorms(cfg.worms);render();updateStats();}
function makeWorms(count){const cells=shuffle(Array.from({length:100},(_,i)=>i)).slice(0,count);const dirs=["↑","↓","←","→"];worms=cells.map((cell,i)=>({id:i,cell,dir:dirs[Math.floor(Math.random()*4)],face:colors[Math.floor(Math.random()*colors.length)],alive:true}));}
function render(){board.innerHTML="";const byCell=new Map(worms.filter(w=>w.alive).map(w=>[w.cell,w]));for(let i=0;i<100;i++){const cell=document.createElement("div");cell.className="worm-cell";const w=byCell.get(i);if(w){const b=document.createElement("button");b.className="worm";b.type="button";b.textContent=w.face;b.title="Worm facing "+w.dir+" — tap to move";b.setAttribute("aria-label",b.title);b.addEventListener("click",()=>moveWorm(w.id,b));cell.appendChild(b);}board.appendChild(cell);}}
function pathCells(w){const r=Math.floor(w.cell/10),c=w.cell%10,arr=[];let rr=r,cc=c;for(let n=0;n<10;n++){if(w.dir==="↑")rr--;if(w.dir==="↓")rr++;if(w.dir==="←")cc--;if(w.dir==="→")cc++;if(rr<0||rr>9||cc<0||cc>9)break;arr.push(rr*10+cc);}return arr;}
function isBlocked(w){const occupied=new Set(worms.filter(x=>x.alive&&x.id!==w.id).map(x=>x.cell));return pathCells(w).some(c=>occupied.has(c));}
function moveWorm(id,button){if(locked)return;const w=worms.find(x=>x.id===id);if(!w||!w.alive)return;if(isBlocked(w)){activeWorm=id;showQuestion();}else{escapeWorm(w,button);}}
function escapeWorm(w,button){w.alive=false;escaped++;if(button){button.classList.add("escaping");const d=w.dir;button.style.setProperty("--dx",d==="←"?"-70px":d==="→"?"70px":"0");button.style.setProperty("--dy",d==="↑"?"-70px":d==="↓"?"70px":"0");}setTimeout(()=>{render();updateStats();checkEnd();},260);}
function showQuestion(){locked=true;const qs=LEVELS[levelKey].questions;const q=qs[Math.floor(Math.random()*qs.length)];document.getElementById("questionNumber").textContent="A little English challenge";document.getElementById("questionText").textContent=q[0];const box=document.getElementById("answerOptions");box.innerHTML="";document.getElementById("quizFeedback").textContent="Choose the best answer to help the worm!";q.slice(1,4).forEach((answer,i)=>{const b=document.createElement("button");b.className="answer-option";b.textContent=String.fromCharCode(65+i)+". "+answer;b.addEventListener("click",()=>answerQuestion(i,q[4],b));box.appendChild(b);});quizModal.classList.remove("hidden");}
function answerQuestion(choice,correct,button){const feedback=document.getElementById("quizFeedback");document.querySelectorAll(".answer-option").forEach(b=>b.disabled=true);if(choice===correct){stars++;feedback.textContent="Brilliant! ⭐ Correct answer!";feedback.style.color="#239b70";}else{lives--;feedback.textContent="Good try! 💗 The correct answer is "+String.fromCharCode(65+correct)+". "+LEVELS[levelKey].questions.find(q=>q[0]===document.getElementById("questionText").textContent)?.[correct+1];feedback.style.color="#d94e79";}
 setTimeout(()=>{quizModal.classList.add("hidden");const w=worms.find(x=>x.id===activeWorm);if(w&&w.alive)escapeWorm(w,null);else{locked=false;checkEnd();}},1050);}
function updateStats(){const total=LEVELS[levelKey].worms;document.getElementById("wormCount").textContent=total-escaped;document.getElementById("starCount").textContent=stars;document.getElementById("lifeCount").textContent=lives;const p=Math.round(escaped/total*100);document.getElementById("progressText").textContent=p+"%";document.getElementById("progressBar").style.width=p+"%";}
function checkEnd(){locked=false;if(lives<=0){finish(false);return;}if(escaped>=LEVELS[levelKey].worms)finish(true);}
function finish(won){locked=true;document.getElementById("endEmoji").textContent=won?(stars>=7?"🏆":"🌟"):"💪";document.getElementById("endTitle").textContent=won?"You are a Worm Garden Champion!":"Keep practising, superstar!";document.getElementById("endMessage").textContent=won?`You helped all ${LEVELS[levelKey].worms} worms escape and collected ${stars} star(s). Amazing English skills!`:`You escaped ${escaped} worms and earned ${stars} star(s). Have another go — you can do it!`;endModal.classList.remove("hidden");}
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),1700);}
document.querySelectorAll(".level-card").forEach(b=>b.addEventListener("click",()=>startGame(b.dataset.level)));
document.getElementById("homeButton").addEventListener("click",goHome);document.getElementById("endHomeButton").addEventListener("click",goHome);
function goHome(){quizModal.classList.add("hidden");endModal.classList.add("hidden");gameScreen.classList.add("hidden");homeScreen.classList.remove("hidden");locked=false;}
document.getElementById("restartButton").addEventListener("click",()=>startGame(levelKey));
document.getElementById("changeButton").addEventListener("click",goHome);
document.getElementById("playAgainButton").addEventListener("click",()=>{endModal.classList.add("hidden");startGame(levelKey);});
document.getElementById("hintButton").addEventListener("click",()=>{if(locked)return;const clear=worms.find(w=>w.alive&&!isBlocked(w));if(clear){const cell=board.children[clear.cell];cell?.querySelector(".worm")?.classList.add("hint-glow");toast("Try a worm with a clear path! ✨");setTimeout(()=>cell?.querySelector(".worm")?.classList.remove("hint-glow"),1300);}else toast("Every path is blocked. Tap a worm for a question! 💡");});
document.getElementById("closeQuiz").addEventListener("click",()=>{quizModal.classList.add("hidden");locked=false;});
