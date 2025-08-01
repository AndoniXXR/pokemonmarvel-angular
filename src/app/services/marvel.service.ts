import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface MarvelCharacter {
  id: number;
  name: string;
  description: string;
  thumbnail: {
    path: string;
    extension: string;
  };
  comics: {
    available: number;
  };
  series: {
    available: number;
  };
}

export interface MarvelResponse {
  data: {
    offset: number;
    limit: number;
    total: number;
    count: number;
    results: MarvelCharacter[];
  };
}

@Injectable({
  providedIn: 'root'
})
export class MarvelService {
  private baseUrl = 'https://gateway.marvel.com/v1/public';
  private publicKey = '61e34b60405965dd5e7a67020cfec20a';

  constructor(private http: HttpClient) {}

  getCharacters(limit: number = 20, offset: number = 0): Observable<MarvelResponse> {
    return this.http.get<MarvelResponse>(
      `${this.baseUrl}/characters?apikey=${this.publicKey}&limit=${limit}&offset=${offset}`
    );
  }

  getCharacter(id: number): Observable<MarvelResponse> {
    return this.http.get<MarvelResponse>(
      `${this.baseUrl}/characters/${id}?apikey=${this.publicKey}`
    );
  }

  searchCharacters(name: string): Observable<MarvelResponse> {
    return this.http.get<MarvelResponse>(
      `${this.baseUrl}/characters?nameStartsWith=${name}&apikey=${this.publicKey}`
    );
  }

  getCharacterImage(character: MarvelCharacter): string {
    return `${character.thumbnail.path}.${character.thumbnail.extension}`;
  }

  getCharacterSuggestions(query: string): Observable<string[]> {
    console.log('MarvelService: Getting suggestions for:', query);
    if (query.length < 2) {
      console.log('MarvelService: Query too short, returning empty array');
      return new Observable<string[]>(observer => observer.next([]));
    }
    
    const url = `${this.baseUrl}/characters?nameStartsWith=${query}&limit=10&apikey=${this.publicKey}`;
    console.log('MarvelService: Making request to:', url);
    
    return this.http.get<MarvelResponse>(url).pipe(
      map(response => {
        console.log('MarvelService: API response received:', response);
        const suggestions = response.data.results.map(character => character.name);
        console.log('MarvelService: Extracted suggestions:', suggestions);
        return suggestions;
      })
    );
  }
}