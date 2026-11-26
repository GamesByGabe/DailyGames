# Daily Puzzle Games

A collection of daily browser games built by Gabriel Alavrado. Temp-It is currently the only game available.

## Games

### [https://gamesbygabe.github.io/DailyGames/pages/temp-it.html](Temp-It)
Guess today's hidden 5-letter word in 6 attempts.

![Temp-It gameplay preview](assets/readme-demos/temp-it-demo.gif)

* **Primary Mechanic:** Each guess reveals how close (hot or cold) each letter is to the correct one on the keyboard. 
* **Reset:** Generates a new hidden word every 24 hours at midnight local.
* **Persistent Game State:** Saves submitted guesses and completed games so that refreshing does not lose progress.

## Stack
* **Frontend:** Javascript, HTML5, CSS
* **Storage:** Browser `localStorage`
* **Deployment:** GitHub Pages

## Key Design Decisions
* **State Management:** Stores the game state locally so that players can save progress while not requiring backend storage
* **Generated:** Uses the users local calendar date and a word list to generate the same hidden word for all players.
* **Responsive UI:** Built to be playable across desktop and mobile viewports.