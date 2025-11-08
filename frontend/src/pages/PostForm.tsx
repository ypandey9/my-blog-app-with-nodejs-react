import { useEffect } from "react";
import {useForm} from 'react-hook-form';
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from 'yup';
import { useNavigate,useParams } from "react-router-dom";
import { useMutation,useQuery,useQueryClient } from "@tanstack/react-query";
import api from "../api/axiosInstance";

type Post={id?:string; title:string;body:string;author?:string};

const schema=yup.object({
title:yup.string().required('Title required').min(3),
body:yup.string().required('Body Required').min(10),
}).required();

export default function PostForm() {
    const { id }=useParams<{id:string}>();
    const navigate=useNavigate();
    const queryClient=useQueryClient();

    const {register,handleSubmit,reset,formState:{errors}}=useForm<Post>({
        resolver:yupResolver(schema)
    });

    const {data:post}=useQuery({
        queryKey:['post',id],
        queryFn:()=>api.get(`/posts/${id}`).then(r=>r.data),
        enabled:!!id,
    });

    useEffect(()=>{
        if(post) reset(post)
    },[post,reset]);

    const create=useMutation({
        mutationFn:(newPost:Post)=>api.post('/posts',newPost),
        onSuccess:()=>queryClient.invalidateQueries({queryKey:['posts']}),
    });

    const update=useMutation({
        mutationFn:(updated:Post)=>api.put(`/posts/${id}`,updated),
        onSuccess:()=>{
            queryClient.invalidateQueries({queryKey:['posts']});
            queryClient.invalidateQueries({queryKey:['post',id]});
        },
    });

    function onSubmit(data:Post) {
        if(id){
            update.mutate({...data,id});
        }else {
            create.mutate(data);
        }
        navigate('/posts')
    }

    return (
        <div style={{padding:'1rem'}}>
        <h2>{id?'Edit post':'Create post'}</h2>
        <form onSubmit={handleSubmit(onSubmit)}>
        <div>
            <label>Title</label><br/>
            <input {...register('title')} />
            <p style={{color:"red"}}>{errors.title?.message}</p>
        </div>

          <div>
            <label>Body</label><br/>
            <input {...register('body')} />
            <p style={{color:"red"}}>{errors.body?.message}</p>
        </div>

          <div>
            <label>Author</label><br/>
            <input {...register('author')} />
        </div>
        <button type="submit">{id?'Update':'Create'}</button>
        </form>
        </div>
    ); 
}