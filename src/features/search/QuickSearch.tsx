import { useState } from 'react';
import { useNavigate } from 'react-router';
import { SearchBox } from './SearchBox';
import { suggestionTarget } from './suggestionTarget';
import { useNewSearchBase } from './useNewSearch';
import { searchHref } from './useSearchState';

/** A search box that starts a new search on the search page. */
export function QuickSearch({ id }: { id?: string }) {
  const navigate = useNavigate();
  const base = useNewSearchBase();
  const [text, setText] = useState('');
  return (
    <SearchBox
      id={id}
      value={text}
      onValueChange={setText}
      onSubmit={(q) => {
        void navigate(searchHref({ ...base, q }));
      }}
      onPickSuggestion={(suggestion) => {
        void navigate(suggestionTarget(suggestion, base));
      }}
    />
  );
}
