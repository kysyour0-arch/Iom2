# IOM 2.0 — uruchomienie backendu AI (Google Gemini)

Aplikacja front-end pozostaje na GitHub Pages. Cloudflare Worker pośredniczy w wywołaniach Google Gemini; klucz API nie trafia do repozytorium ani do przeglądarki.

## 1. Sekrety Cloudflare
W Workerze `iom-ai` → Settings → Variables and Secrets dodaj:
- Secret `GEMINI_API_KEY`: klucz utworzony w Google AI Studio.
- Zachowaj istniejący Secret `TURNSTILE_SECRET_KEY`; jest wymagany do ochrony endpointu.

Opcjonalna zmienna:
- `GEMINI_MODEL` = `gemini-3.8-flash` (domyślnie używany, jeśli zmienna nie istnieje).

## 2. Podłącz aplikację
1. Otwórz IOM 2.0 → Opcje.
2. Adres backendu: `https://iom-ai.iom2.workers.dev`.
3. Wybierz `Gemini 3.8 Flash` i kliknij „Testuj AI”.
4. Odśwież aplikację. W razie starej wersji PWA zamknij ją i otwórz ponownie.

## 3. Bezpieczeństwo i limity
- Nie wpisuj klucza Gemini do ustawień IOM ani do plików repozytorium.
- Darmowy limit zależy od wybranego modelu, projektu i aktualnych limitów Google AI Studio; nie jest nielimitowany i może ulec zmianie.
- Przy darmowym poziomie Google może wykorzystywać prompty i odpowiedzi do ulepszania swoich produktów. Nie wysyłaj danych poufnych.
- Worker weryfikuje Cloudflare Turnstile, ogranicza rozmiar i liczbę wiadomości oraz trzyma klucz wyłącznie po stronie serwera.

## 4. Test
- `GET /health` powinno zwrócić `ok:true`, dostawcę Google Gemini, nazwę modelu i informację, czy sekret jest skonfigurowany.
- `POST /api/chat` jest wywoływany przez aplikację.
