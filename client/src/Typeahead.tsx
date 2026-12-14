import { useEffect, useState } from "react";

function Typeahead() {
    const [inputValue, setInputValue] = useState('');
    const [results, setResults] = useState<string[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const handleSelect = (state: string) => {
        setInputValue(state);
        setIsOpen(false);
    };

    useEffect(() => {
        fetch(`/api/states?q=${encodeURIComponent(inputValue)}`)
            .then((res) => res.json())
            .then((data) => setResults(data));
    }, [inputValue]);

    return (
        <div>
            <input
                type="text"
                value={inputValue}
                onChange={(e) => {
                    setInputValue(e.target.value);
                    setIsOpen(true);
                }}
                placeholder="Search a US state"
            />
            {isOpen && results.length > 0 && (
                <ul>
                    {results.map((state) => (
                        <li key={state} onClick={() => handleSelect(state)}>
                            {state}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default Typeahead;