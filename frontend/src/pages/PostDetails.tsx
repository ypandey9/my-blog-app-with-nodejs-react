import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "../api/axiosInstance";

type Post = { id: string; title: string; body: string; author?: string };

async function fetchPost(id: string) {
  const res = await api.get(`/posts/${id}`);
  return res.data as Post;
}

export default function PostDetails() {
  const { id } = useParams<{ id: string }>();

  const {
    data,
    isLoading,
    error,
  } = useQuery(
    {
        queryKey:['post',id],
        queryFn:()=>fetchPost(id!),
        enabled:!!id,
    }
  );

  if (isLoading) return <p>Loading post...</p>;
  if (error) return <p>Error loading post.</p>;
  if (!data) return <p>No post found.</p>;

  return (
    <div style={{ padding: "1rem" }}>
      <h2>{data.title}</h2>
      <p>{data.body}</p>
      <p><em>Author: {data.author || "Anonymous"}</em></p>
      <Link to={`/edit/${data.id}`}><button>Edit</button></Link>
      <Link to="/posts" style={{ marginLeft: "10px" }}>
        <button>Back</button>
      </Link>
    </div>
  );
}
