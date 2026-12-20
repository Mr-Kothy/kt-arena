# UI contract (what must always exist)

The game is built from the files `client/demo-ui-N.js`; a later file can replace a function of an earlier one. When this goes wrong, a button or a panel disappears without any error.
`client/demo-ui-90.js` (part 3) checks the list below 2 seconds after the start and shows a red box in the bottom right corner when something is missing. In the browser console, `__ktCheck()` runs the check again and `__ktContract` shows the result.

## Functions (global)
`render`, `renderMain`, `doApply`, `legalActions`, `applyAction`, `chips`, `renderCards`, `cardEl`, `unitCard`, `gambitPanel`, `reactPanel`, `ployButtons`, `paint`, `face`, `proj`, `fmt`, `lbl`, `btn`, `toast`, `showSec`, `createGame`, `markerControl`, `plShootFx`, `drawMove`, `drawZones`, `drawEqLabels`.

## Page elements (by id)
`panel`, `chips`, `cardL`, `cardR`, `wPanel` (PRŮBĚH), `wLog`, `log`, `ployDr` and `ployTab` (Ploys), `logTab`, `panTab`, `kbuild` (build number), `fbbtn` (Feedback), `menu`, `mnav`, `mright`, `toast`, `gloss`.

## Buttons and controls that the player expects (checked by hand after a larger change)
- End activation (`#endAct`, demo-ui-51; the box with the reason and the emergency version are in demo-ui-90) during every activation. Note: demo-ui-51 hides the button while a move is half-way (`pend`); the box of demo-ui-90 then offers to cancel the move.
- Engage / Conceal choice (`#ordq`, demo-ui-12) when an operative is clicked.
- The action list of the active operative and the target pick on the board.
- Menu: Quick start (`#mquick`), Hot seat, Solo, Saved games, Settings, Rules, Models.
- Top bar: turning point, CP pop-up with VP, Kill grade and Communion.
- Side tabs: GAME (PRŮBĚH), LOG, PLOYS, operative and target cards.
- Terrain annotation editor (demo-ui-77) and the model editors (demo-ui-9, demo-ui-14).

## How to add to the list
Put the name in `FN` or `IDS` in part 3 of `client/demo-ui-90.js` and in this file in the same commit.
