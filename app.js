import{initializeApp}from"https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import{getAuth,signInWithEmailAndPassword,signOut,onAuthStateChanged}from"https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import{getFirestore,collection,addDoc,deleteDoc,getDocs,onSnapshot,query,orderBy,where,serverTimestamp,limit}from"https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import{getDatabase,ref,set,remove,onDisconnect,onValue,serverTimestamp as realtimeTimestamp}from"https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js";
const $=s=>document.querySelector(s),config=window.FIREBASE_CONFIG||{},configured=config.apiKey&&config.apiKey!=="REPLACE_ME";
const views={login:$("#loginView"),profile:$("#profileView"),chat:$("#chatView")};
const ROOM_EMAIL="room@private-cat-chat.app",senderId=localStorage.getItem("catChatSenderId")||crypto.randomUUID();
localStorage.setItem("catChatSenderId",senderId);
let auth,db,rtdb,currentUser,currentProfile,unsubscribeMessages;
function showView(name){Object.entries(views).forEach(([key,element])=>element.hidden=key!==name)}
if(!configured){$("#setupNotice").hidden=false;showView("login")}else{const app=initializeApp(config);auth=getAuth(app);db=getFirestore(app);rtdb=getDatabase(app);onAuthStateChanged(auth,user=>{if(!user){showView("login");return}if(!user.providerData.some(provider=>provider.providerId==="password")){signOut(auth);return}handleAuthChange(user)})}
$("#loginForm").onsubmit=async e=>{e.preventDefault();const button=$("#loginButton"),error=$("#loginError");button.disabled=true;error.textContent="";try{await signInWithEmailAndPassword(auth,ROOM_EMAIL,$("#passwordInput").value)}catch(err){console.error(err);error.textContent="비밀번호가 맞지 않아요.";button.disabled=false;$("#passwordInput").select()}};
async function handleAuthChange(user){if(unsubscribeMessages)unsubscribeMessages();currentUser=user;const nickname=localStorage.getItem("catChatNickname");if(!nickname){showView("profile");return}currentProfile={nickname};enterChat()}
function enterChat(){showView("chat");connectPresence();listenForMessages();cleanOldMessages()}
$("#profileForm").onsubmit=e=>{e.preventDefault();const nickname=$("#nicknameInput").value.trim();if(nickname.length<2||nickname.length>12)return;localStorage.setItem("catChatNickname",nickname);currentProfile={nickname};enterChat()};
function editNickname(){localStorage.removeItem("catChatNickname");location.reload()}
$("#logoutButton").onclick=editNickname;
async function connectPresence(){const connected=ref(rtdb,".info/connected"),userRef=ref(rtdb,`presence/${senderId}`);onValue(connected,async snap=>{if(!snap.val())return;await onDisconnect(userRef).remove();await set(userRef,{online:true,uid:currentUser.uid,at:realtimeTimestamp()})});onValue(ref(rtdb,"presence"),snap=>{const count=snap.exists()?Object.values(snap.val()).filter(item=>item?.uid===currentUser.uid).length:0;$("#onlineCount").textContent=`${count}명 접속 중`;$("#onlineDot").classList.toggle("active",count>0)});addEventListener("beforeunload",()=>remove(userRef))}
const cats=["🐈","🐈‍⬛","😺","😸","😼","🙀","😽","😹"],colors=["#e9d8c7","#dbe3ea","#e1dbe9","#d7e7df","#ebe3ca","#e8d8d8","#d9e5e8","#e3e0d6"];
function identity(id){const hash=[...id].reduce((v,c)=>((v<<5)-v+c.charCodeAt(0))|0,0),i=Math.abs(hash)%cats.length;return{cat:cats[i],color:colors[i]}}
function formatTime(ts){return ts?.toDate?ts.toDate().toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit",hour12:false}):"전송 중"}
function listenForMessages(){const q=query(collection(db,"messages"),orderBy("createdAt","asc"),limit(300));unsubscribeMessages=onSnapshot(q,snap=>{const box=$("#messages");box.innerHTML="";if(snap.empty){box.innerHTML='<div class="empty-state"><span>🐾</span><p>조용하네요. 첫 메시지를 남겨보세요.</p></div>';return}const day=document.createElement("div");day.className="day-divider";day.textContent="오늘";box.append(day);snap.forEach(item=>box.append(renderMessage(item.data())));requestAnimationFrame(()=>box.scrollTop=box.scrollHeight)})}
function renderMessage(m){const mine=m.senderId===senderId,row=document.createElement("article");row.className=`message-row${mine?" mine":""}`;const avatar=document.createElement("div"),id=identity(m.senderId||"cat");avatar.className="cat-avatar";avatar.style.background=id.color;avatar.textContent=id.cat;const stack=document.createElement("div");stack.className="message-stack";const name=document.createElement("div");name.className="message-name";name.textContent=m.nickname||"고양이";const bubble=document.createElement("div");bubble.className="bubble";bubble.textContent=m.text;const time=document.createElement("time");time.className="time";time.textContent=formatTime(m.createdAt);stack.append(name,bubble,time);row.append(avatar,stack);return row}
const input=$("#messageInput"),send=$("#sendButton");
function updateComposer(){input.style.height="auto";input.style.height=`${Math.min(input.scrollHeight,126)}px`;send.disabled=!input.value.trim()}
input.oninput=updateComposer;input.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#composer").requestSubmit()}};
$("#composer").onsubmit=async e=>{e.preventDefault();const text=input.value.trim();if(!text)return;send.disabled=true;try{await addDoc(collection(db,"messages"),{text,nickname:currentProfile.nickname,senderId,createdAt:serverTimestamp()});input.value="";updateComposer()}catch(error){console.error(error);alert("메시지를 보내지 못했어요.");updateComposer()}};
$("#emojiButton").onclick=()=>$("#emojiPanel").hidden=!$("#emojiPanel").hidden;
$("#emojiPanel").onclick=e=>{if(e.target.tagName!=="BUTTON")return;input.value+=e.target.textContent;$("#emojiPanel").hidden=true;input.focus();updateComposer()};
async function cleanOldMessages(){const midnight=new Date;midnight.setHours(0,0,0,0);try{const old=await getDocs(query(collection(db,"messages"),where("createdAt","<",midnight)));await Promise.all(old.docs.map(m=>deleteDoc(m.ref)))}catch(e){console.warn("오래된 메시지 정리를 건너뜁니다.",e)}}
