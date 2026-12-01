import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

function adminApp() {
  if (getApps().length) return getApps()[0];
  const projectId=process.env.FIREBASE_PROJECT_ID;
  const clientEmail=process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey=process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g,"\n");
  if(!projectId||!clientEmail||!privateKey) throw new Error("Missing Firebase Admin environment variables");
  return initializeApp({credential:cert({projectId,clientEmail,privateKey}),projectId});
}
export default async function handler(req,res) {
  res.setHeader("Cache-Control","no-store");
  if(req.method!=="POST"){res.setHeader("Allow","POST");return res.status(405).json({error:"Method not allowed"});}
  try {
    const app=adminApp();
    const authHeader=req.headers.authorization||"";
    if(!authHeader.startsWith("Bearer "))return res.status(401).json({error:"Sign in required"});
    const decoded=await getAuth(app).verifyIdToken(authHeader.slice(7),true);
    const message=typeof req.body?.message==="string"?req.body.message.trim():"";
    if(message.length<10||message.length>1000)return res.status(400).json({error:"Message must be 10–1000 characters"});
    const db=getFirestore(app);
    const limitRef=db.collection("apiRateLimits").doc(decoded.uid);
    const messageRef=db.collection("messages").doc();
    await db.runTransaction(async tx=>{
      const limit=await tx.get(limitRef);
      const now=Date.now();
      const last=limit.exists?limit.data().lastMessageAt?.toMillis?.()||0:0;
      if(now-last<60_000)throw new Error("RATE_LIMIT");
      tx.set(limitRef,{lastMessageAt:FieldValue.serverTimestamp()});
      tx.set(messageRef,{
        uid:decoded.uid,
        email:decoded.email||null,
        message,
        createdAt:FieldValue.serverTimestamp(),
        status:"unread"
      });
    });
    return res.status(201).json({ok:true});
  } catch(error) {
    if(error.message==="RATE_LIMIT")return res.status(429).json({error:"Please wait one minute before sending another message."});
    console.error("Contact API error:",error.message);
    return res.status(401).json({error:"Could not verify your session or save the message."});
  }
}