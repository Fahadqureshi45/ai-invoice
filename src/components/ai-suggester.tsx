
"use client";

import type { ChangeEvent } from 'react';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { getAiSuggestions } from '@/lib/actions';
import type { SuggestedItem } from '@/lib/types';
import { Sparkles, Loader2 } from 'lucide-react';

interface AISuggesterProps {
  onSuggestionSelect: (item: SuggestedItem) => void;
}

export function AISuggester({ onSuggestionSelect }: AISuggesterProps) {
  const [keywords, setKeywords] = useState('');
  const [suggestions, setSuggestions] = useState<SuggestedItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [noSuggestionsFound, setNoSuggestionsFound] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setKeywords(e.target.value);
    if (noSuggestionsFound) {
      setNoSuggestionsFound(false); // Reset if user types new keywords
    }
  };

  const fetchSuggestions = async () => {
    if (!keywords.trim()) {
      toast({
        title: "Keywords required",
        description: "Please enter some keywords to get suggestions.",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    setSuggestions([]);
    setNoSuggestionsFound(false);
    const result = await getAiSuggestions(keywords);
    setIsLoading(false);

    if (result.error) {
      toast({
        title: 'Error',
        description: result.error,
        variant: 'destructive',
      });
    } else if (result.suggestions && result.suggestions.length > 0) {
      setSuggestions(result.suggestions);
    } else {
      setNoSuggestionsFound(true);
    }
  };

  return (
    <Card className="shadow-md">
      <CardHeader>
        <CardTitle className="font-headline text-lg text-primary flex items-center">
          <Sparkles className="mr-2 h-5 w-5 text-accent" />
          AI Item Suggester
        </CardTitle>
        <CardDescription className="font-body">
          Enter keywords to get item description and rate suggestions.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-4">
          <Input
            type="text"
            placeholder="e.g., web design, consultation"
            value={keywords}
            onChange={handleInputChange}
            className="font-body"
            aria-label="Keywords for AI suggestions"
          />
          <Button onClick={fetchSuggestions} disabled={isLoading} className="bg-accent hover:bg-accent/90">
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span className="ml-2 font-body">Suggest</span>
          </Button>
        </div>
        {isLoading && (
          <div className="text-center p-4 font-body text-muted-foreground">
            <Loader2 className="h-5 w-5 animate-spin inline mr-2" />
            Loading suggestions...
          </div>
        )}
        {!isLoading && suggestions.length > 0 && (
          <ScrollArea className="h-40 rounded-md border p-2">
            <ul className="space-y-2">
              {suggestions.map((suggestion, index) => (
                <li key={index} className="p-2 border rounded-md hover:bg-secondary cursor-pointer"
                  onClick={() => onSuggestionSelect(suggestion)}
                  onKeyDown={(e) => e.key === 'Enter' && onSuggestionSelect(suggestion)}
                  tabIndex={0}
                  role="button"
                  aria-label={`Use suggestion: ${suggestion.description} at rate ${suggestion.rate}`}
                >
                  <p className="font-semibold font-body">{suggestion.description}</p>
                  <p className="text-sm text-muted-foreground font-body">Rate: ${suggestion.rate.toFixed(2)}</p>
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
        {!isLoading && suggestions.length === 0 && noSuggestionsFound && (
           <p className="text-center p-4 font-body text-muted-foreground">
            No suggestions found for the given keywords. Try different keywords.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
