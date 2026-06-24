
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const DB = './keys.json';

app.use(express.json());
app.use(express.static('public'));

function load(){
 if(!fs.existsSync(DB)) fs.writeFileSync(DB,'{}');
 return JSON.parse(fs.readFileSync(DB,'utf8'));
}
function save(d){ fs.writeFileSync(DB, JSON.stringify(d,null,2)); }

function makeKey(){
 return 'GAME-' + crypto.randomBytes(3).toString('hex').toUpperCase();
}

app.post('/api/generate',(req,res)=>{
 const db=load();
 const key=makeKey();
 db[key]={createdAt:Date.now(),used:false};
 save(db);
 res.json({success:true,key});
});

app.post('/api/verify',(req,res)=>{
 const {key}=req.body;
 const db=load();

 if(!db[key]) return res.json({status:'INVALID'});
 if(db[key].used) return res.json({status:'USED'});

 if(Date.now()-db[key].createdAt > 86400000)
   return res.json({status:'EXPIRED'});

 db[key].used=true;
 save(db);

 res.json({status:'VALID'});
});

app.listen(PORT,()=>console.log('Running on '+PORT));
