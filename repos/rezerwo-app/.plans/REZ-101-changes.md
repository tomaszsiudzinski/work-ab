# REZ-101: Lista zmian w plikach

Ścieżki są podane względem katalogu głównego klonu warsztatowego.

## Zmień `repos/rezerwo-app/api/src/Rezerwo.Api/Rooms/RoomsController.cs`

Wstrzyknij `TimeProvider` do `RoomsController`. Pobierz strefę czasową biura przez `JOIN offices` i pole `time_zone` w `RoomRow`. `FinanceWeek.LocalDay(now, zone)` zwraca `DateOnly`. Przekaż go do `FinanceWeek.Bounds(day, zone)`, które zwraca lokalne `(DateTime start, DateTime endExclusive)`. Jeśli lokalne `now` jest wcześniejsze niż `start`, użyj `day.AddDays(-7)`. Przelicz obie granice na UTC przez `TimeZoneInfo.ConvertTimeToUtc` i dopiero wtedy porównaj je z `starts_at_utc`. Zaktualizuj istniejący typ odpowiedzi `Room` zwracany przez `List`.

## Zmień `repos/rezerwo-app/api/src/Rezerwo.Api/Rooms/RoomModels.cs`

Dodaj `weekly_booking_count` do `Room`. Nie zmieniaj typów używanych przez pozostałe trasy.

## Dodaj `repos/rezerwo-app/api/tests/Rezerwo.Api.Tests/WeeklyRoomCountTests.cs`

Użyj stałego zegara dla Warszawy i Lizbony. Sprawdź obie granice tygodnia, anulowane rezerwacje, liczniki zerowe i oba filtry sal.
