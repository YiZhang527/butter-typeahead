import { useEffect, useState } from "react";

function Typeahead() {
    const [inputValue, setInputValue] = useState('');
    const [results, setResults] = useState<string[]>([]);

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
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Search a US state"
            />
            <ul>
                {results.map((state) => (
                    <li key={state}>{state}</li>
                ))}
            </ul>
        </div>
    );
}

export default Typeahead;