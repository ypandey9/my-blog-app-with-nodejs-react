const express=require('express');
const cors=require('cors');
const bodyParser=require('body-parser');
const fs=require('fs-extra');
const { nanoid } = require('nanoid');
const path=require('path');
const { Console, error } = require('console');

const app=express();
const PORT=5000;
const DB_FILE=path.join(__dirname,'posts.json');

app.use(cors());
app.use(bodyParser.json());

app.post('/auth/login',(req,res)=>{

    const {username,password}=req.body;

    if(username==='admin' && password==='1234') {

        const token='demo-jwt-'+Date.now();
        return res.json({token,user:{username}});
    }

    return res.status(401).json({error: 'Invalid Credentials'});
});

async function readPosts() {

    const exists=await fs.pathExists(DB_FILE);
    if(!exists) return [];
    const txt=await fs.readFile(DB_FILE,'utf-8');
    return JSON.parse(txt || '[]');
}

async function writePosts(posts) {
 await fs.writeFile(DB_FILE,JSON.stringify(posts,null,2));   
}

app.get('/posts',async (req,res)=>{

    const posts=await readPosts();
    res.json(posts);
});

app.get('/posts/:id',async (req,res)=>{

    const posts=await readPosts();
    const post=posts.find(p=>p.id===req.params.id);

    if(!post) return res.status(404).json({error:'Not Found'});
    res.json(post);
});

app.post('/posts',async (req,res)=>{

    const auth=req.headers.authorization;
    if(!auth || !auth.startsWith('Bearer demo-jwt-')) {

        return res.status(401).json({error:'Unauthorized'});
    }

    const posts =await readPosts();
    const {title,body,author}=req.body;
    const post={id:nanoid(),title,body,author:author || 'Anonymous'};
    posts.unshift(post);
    await writePosts(posts);
    res.status(201).json(post);
});

app.put('/posts/:id',async (req,res)=>{

    const auth=req.headers.authorization;
    if(!auth || !auth.startsWith('Bearer demo-jwt-')) {
     return res.status(401).json({error:'Unauthorized'});
    }

    const posts=await readPosts();
    const idx=posts.findIndex(p=>p.id===req.params.id);
    if(idx===-1) return res.status(404).json({error:'Not Found'});
    posts[idx]={...posts[idx],...req.body};
    await writePosts(posts);
    res.json(posts[idx]);
});

app.delete('/posts/:id',async (req,res)=>{

    const auth=req.headers.authorization;
    if(!auth || !auth.startsWith('Bearer demo-jwt-')) {

        return res.status(401).json({error:'Unauthorized'});
    }

    let posts=await readPosts();
    posts=posts.filter(p=>p.id !==req.params.id);
    await writePosts(posts);
    res.status(204).end();
});

app.listen(PORT,()=>{

    console.log(`Mock backend running on http://localhost:${PORT}`);
    
});