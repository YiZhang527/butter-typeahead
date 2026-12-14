import { useEffect, useState, type KeyboardEvent } from "react";

function Typeahead() {
    const [inputValue, setInputValue] = useState('');
    const [results, setResults] = useState<string[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);

    const handleSelect = (state: string) => {
        setInputValue(state);
        setIsOpen(false);
        setActiveIndex(-1);
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (!isOpen || results.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((prev) => (prev + 1) % results.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
        } else if (e.key === 'Enter' && activeIndex >= 0) {
            e.preventDefault();
            handleSelect(results[activeIndex]);
        } else if (e.key === 'Escape') {
            setIsOpen(false);
            setActiveIndex(-1);
        }
    };

    useEffect(() => {
        const controller = new AbortController();

        const timer = setTimeout(() => {
            fetch(`/api/states?q=${encodeURIComponent(inputValue)}`, {
                signal: controller.signal,
            })
                .then((res) => res.json())
                .then((data) => setResults(data))
                .catch(() => {});
        }, 250);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [inputValue]);

    return (
        <div>
            <input
                type="text"
                value={inputValue}
                onChange={(e) => {
                    setInputValue(e.target.value);
                    setIsOpen(true);
                    setActiveIndex(-1);
                }}
                onKeyDown={handleKeyDown}
                onBlur={() => setIsOpen(false)}
                placeholder="Search a US state"
            />
            {isOpen && results.length > 0 && (
                <ul>
                    {results.map((state, index) => (
                        <li
                            key={state}
                            onMouseDown={(e) => {
                                e.preventDefault();
                                handleSelect(state);
                            }}
                            onMouseEnter={() => setActiveIndex(index)}
                            className={index === activeIndex ? 'active' : ''}
                        >
                            {state}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default Typeahead;