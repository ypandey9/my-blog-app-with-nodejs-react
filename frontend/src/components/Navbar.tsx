import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Navbar() {
    const auth=useAuth();
    return (
        <nav style={{
            padding:"1rem",
            background:"#f5f5f5",
            display:"flex",
            gap:"1rem"}}>
<Link to="/home">Home</Link>
<Link to="/posts">Posts</Link>
{auth.user ?(
    <>
    <Link to="/create">Create</Link>
    <button onClick={auth.logout}>Logout</button>
    </>
):(
    <Link to="/login">Login</Link>
)}
        </nav>
    );
}