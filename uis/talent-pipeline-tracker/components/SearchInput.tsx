interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

const SearchInput = ({ value, onChange }: SearchInputProps) => (
  <div className="w-full">
    <label htmlFor="candidate-search" className="sr-only">
      Buscar candidaturas por nombre o email
    </label>
    <input
      id="candidate-search"
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Buscar por nombre o email…"
      className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
    />
  </div>
);

export default SearchInput;
