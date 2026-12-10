import { Link } from "react-router-dom";
import { FaLink } from "react-icons/fa";

const Logo = ({ to = "/", className = "" })=>(
    <Link to={ to } className={`group inline-flex items-center gap-2.5 font-bold tracking-tight ${className}`}>
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary text-white shadow-sm shadow-primary/30 transition group-hover:scale-105">
            <FaLink className="h-3.5 w-3.5" />
        </span>
        <span className="text-lg">Small<span className="text-primary dark:text-primary-light">-link</span></span>
    </Link>
);

export default Logo;
