# IOM 2.0 — uruchomienie backendu AI

Aplikacja front-end pozostaje na GitHub Pages. Cloudflare Worker pośredniczy w wywołaniach OpenAI; klucz API nie trafia do repozytorium ani do przeglądarki.

## 1. Utwórz Worker
1. Zaloguj się do Cloudflare i otwórz Workers & Pages.
2. Utwórz Worker o nazwie `iom-ai`.
3. Wklej zawartość pliku `worker/index.js` do edytora Workera i wdroż.
4. W ustawieniach Workera dodaj sekret `OPENAI_API_KEY` z kluczem z OpenAI API.
5. Ustaw zmienne `APP_ORIGIN=https://kysyour0-arch.github.io` oraz `OPENAI_MODEL=gpt-6.3-astra`.
6. Jeśli domena GitHub Pages repozytorium jest inna, ustaw APP_ORIGIN na dokładny origin strony (bez ścieżki /Iom2).

## 2. Podłącz aplikację
1. Otwórz IOM 2.0 → Opcje.
2. W polu backendu wpisz adres Workera, np. `https://iom-ai.<twoja-subdomena>.workers.dev`.
3. Wybierz model i kliknij „Testuj AI”.
4. Odśwież aplikację. W razie starej wersji PWA zamknij ją i otwórz ponownie.

## 3. Sekrety i koszty
- Nie wpisuj klucza OpenAI do ustawień IOM ani do plików repozytorium.
- API OpenAI jest rozliczane oddzielnie od abonamentu ChatGPT; ustaw limity wydatków w panelu OpenAI.
- Przed publicznym udostępnieniem dodaj Cloudflare Rate Limiting / Turnstile lub autoryzację użytkowników. CORS ogranicza przeglądarki, ale sam nie jest uwierzytelnieniem i nie blokuje wywołań spoza przeglądarki.
- Worker przyjmuje tylko określone modele, ogranicza rozmiar żądania i ustawia `store:false`.

## 4. Test
- `GET /health` powinno zwrócić `{"ok":true,...}`.
- `POST /api/chat` jest wywoływany przez aplikację.
