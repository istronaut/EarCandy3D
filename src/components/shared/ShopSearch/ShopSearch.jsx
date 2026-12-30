import "./ShopSearch.css";

export default function ShopSearch({ value = "", onSearch }) {
    const handleSubmit = (e) => {
        e.preventDefault();
        onSearch?.(value);
    };

    const handleChange = (e) => {
        onSearch?.(e.target.value);
    };

    return (
        <form onSubmit={handleSubmit} className="shop-search" role="search">
            <i className="material-icons shop-search-icon" aria-hidden="true">
                search
            </i>
            <input
                type="search"
                placeholder="Search audio hardware..."
                aria-label="Search audio hardware"
                className="shop-search-input"
                value={value}
                onChange={handleChange}
            />
        </form>
    );
}
