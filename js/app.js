import { auth, db } from "./firebase.js";
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
  sendPasswordResetEmail, onAuthStateChanged, updateProfile
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  doc, setDoc, getDoc, collection, getDocs, deleteDoc, serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const $ = id => document.getElementById(id);
const status = (id, msg) => $(id).textContent = msg;
let currentUser = null;
const games = {
  "call-of-duty":"Call of Duty", minecraft:"Minecraft",
  "forza-horizon":"Forza Horizon", "ea-sports-fc":"EA Sports FC",
  valorant:"Valorant", "gta-v":"GTA V"
};
const friendlyError = e => ({
  "auth/email-already-in-use":"That email already has an account.",
  "auth/invalid-email":"Enter a valid email address.",
  "auth/weak-password":"Use a stronger password (at least 8 characters).",
  "auth/invalid-credential":"Email or password is incorrect.",
  "auth/too-many-requests":"Too many attempts. Please try again later."
}[e.code] || "Something went wrong. Please try again.");

$("registerBtn").onclick = async () => {
  const email=$("email").value.trim(), password=$("password").value;
  if(password.length<8) return status("authStatus","Use a password with at least 8 characters.");
  try {
    const cred=await createUserWithEmailAndPassword(auth,email,password);
    await setDoc(doc(db,"users",cred.user.uid),{
      displayName:"Air Force Gamer", email:cred.user.email,
      bio:"Welcome to my gaming universe.", createdAt:serverTimestamp()
    });
    status("authStatus","Account created. Welcome to Air Force Gaming!");
  } catch(e){status("authStatus",friendlyError(e));}
};
$("loginBtn").onclick = async () => {
  try { await signInWithEmailAndPassword(auth,$("email").value.trim(),$("password").value); status("authStatus","Signed in successfully."); }
  catch(e){status("authStatus",friendlyError(e));}
};
$("resetBtn").onclick = async () => {
  const email=$("email").value.trim();
  if(!email) return status("authStatus","Enter your email address first.");
  try { await sendPasswordResetEmail(auth,email); status("authStatus","If the account exists, a reset email has been sent."); }
  catch(e){status("authStatus",friendlyError(e));}
};
$("logoutBtn").onclick = () => signOut(auth).then(()=>status("authStatus","Signed out."));
onAuthStateChanged(auth, async user => {
  currentUser=user;
  $("sessionStatus").textContent=user ? "● PLAYER ONLINE" : "GUEST MODE";
  $("logoutBtn").hidden=!user;
  $("registerBtn").hidden=!!user; $("loginBtn").hidden=!!user; $("resetBtn").hidden=!!user;
  document.querySelectorAll(".fav").forEach(b=>b.disabled=!user);
  if(!user){$("profileInfo").textContent="Sign in to load your player profile."; $("savedGames").innerHTML="<li>Sign in to see favourites.</li>";return;}
  const snap=await getDoc(doc(db,"users",user.uid));
  const p=snap.exists()?snap.data():{};
  $("profileInfo").textContent=`Signed in as ${user.email}`;
  $("displayName").value=p.displayName||"";
  $("bio").value=p.bio||"";
  await loadFavorites();
});
$("saveProfileBtn").onclick=async()=>{
  if(!currentUser)return status("profileStatus","Please sign in first.");
  const displayName=$("displayName").value.trim(), bio=$("bio").value.trim();
  if(displayName.length<2)return status("profileStatus","Display name must be at least 2 characters.");
  try{
    await setDoc(doc(db,"users",currentUser.uid),{displayName,bio,updatedAt:serverTimestamp()},{merge:true});
    status("profileStatus","Profile saved to your account.");
  }catch(e){status("profileStatus","Could not save profile. Check your connection and rules.");}
};
async function loadFavorites(){
  const snap=await getDocs(collection(db,"users",currentUser.uid,"favorites"));
  $("savedGames").innerHTML="";
  const saved=new Set(snap.docs.map(d=>d.id));
  Object.entries(games).forEach(([id,name])=>{
    const b=document.querySelector(`.fav[data-game="${id}"]`);
    b.textContent=(saved.has(id)?"★ SAVED ":"☆ SAVE ")+ "FAVOURITE";
  });
  if(!snap.size){$("savedGames").innerHTML="<li>No favourites saved yet.</li>";return;}
  snap.forEach(d=>{const li=document.createElement("li");li.textContent=games[d.id]||d.id;$("savedGames").append(li);});
}
document.querySelectorAll(".fav").forEach(b=>b.onclick=async()=>{
  if(!currentUser)return;
  const ref=doc(db,"users",currentUser.uid,"favorites",b.dataset.game);
  try{
    const snap=await getDoc(ref);
    if(snap.exists()) await deleteDoc(ref);
    else await setDoc(ref,{gameId:b.dataset.game,gameName:games[b.dataset.game],savedAt:serverTimestamp()});
    await loadFavorites();
  }catch(e){status("profileStatus","Could not update favourites. Check your Firestore rules.");}
});
$("sendMessageBtn").onclick=async()=>{
  if(!currentUser)return status("contactStatus","Please sign in before sending a message.");
  const message=$("contactMessage").value.trim();
  if(message.length<10||message.length>1000)return status("contactStatus","Message must be between 10 and 1000 characters.");
  try{
    const token=await currentUser.getIdToken();
    const response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${token}`},body:JSON.stringify({message})});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||"Request failed");
    $("contactMessage").value="";
    status("contactStatus","Message sent successfully.");
  }catch(e){status("contactStatus",e.message==="Request failed"?"Could not send message. Please try again.":e.message);}
};