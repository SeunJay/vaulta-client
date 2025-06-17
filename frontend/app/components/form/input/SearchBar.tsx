"use client";
import SearchBarIcon from "@/components/svg_components/SearchBarIcon";
import React, { useEffect, useRef, useState } from "react";

interface SearchBarProps {
    className?: string;
    onSearch: (query: string) => void;
    debounceTime?: number;
    placeholder?: string;
}

const SearchBar = ({
    className,
    onSearch,
    debounceTime = 500,
    placeholder = "Search...",
}: SearchBarProps) => {
    const [query, setQuery] = useState("");

    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!query.trim()) {
            onSearch("");
            return;
        }

        const handler = setTimeout(() => {
            onSearch(query.trim());
        }, debounceTime);

        return () => clearTimeout(handler);
    }, [query, debounceTime, onSearch]);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key === "k") {
                event.preventDefault();
                inputRef.current?.focus();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);

    return (
        <div className="relative w-auto">
            <span className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2">
                <SearchBarIcon strokeColor="#A4A7AE" />
            </span>
            <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={placeholder}
                className={`${className} ${query !== "" ? "!border-2 !border-[#141414]" : ""} shadow-theme-xs focus:ring-brand-500/10 dark:focus:border-brand-800 dark:bg-[#0C0E12 h-[40px] w-full rounded-lg border border-[#D5D7DA] bg-transparent py-2.5 pr-14 pl-12 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-hidden xl:w-[430px] dark:border-gray-800 dark:bg-[#0C0E12] dark:text-white/90 dark:placeholder:text-white/30`}
            />
        </div>
    );
};

export default SearchBar;
