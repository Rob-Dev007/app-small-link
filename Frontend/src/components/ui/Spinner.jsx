const Spinner = ({ className = "h-4 w-4" })=>(
    <span aria-hidden="true" className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} />
);

export default Spinner;
