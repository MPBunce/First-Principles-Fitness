# First Principles Fitness

A static, single-page fitness help site with three tabs:

- **TDEE Calculator**: BMR and maintenance calories (Mifflin-St Jeor, or Katch-McArdle when body fat is entered), activity from a quick pick or from job + daily steps + workouts, calorie targets for each goal, balanced or keto macros, a healthy weight range, and a plan to an optional goal weight: a week-by-week projection split into phases, each with its own calories, macros and meal plan (printable as one PDF).
- **Food Recs**: a meal planner sized to your calculator targets (balanced or keto, 2–4 meals and 0–2 snacks or a 16:8 / 18:6 fasting window, vegetarian / pescatarian / vegan / dairy-free / gluten-free / nut-free filters, leave out fish, pork, beef, poultry, eggs or soy, 80/20 treats, an optional refeed day; tick 4 or more recipes per meal and the days rotate through them), a printable 7-day plan with a weekly shopping list (PDF or plain text), build-your-own-day, a searchable food list, and nutrition habits.
- **Lifting Program**: four simple programs (Phrak's Greyskull LP on 2 or 3 days, Upper/Lower, Upper/Lower + Arms & Shoulders, Push/Pull/Legs). Enter starting weights (or fill them from bodyweight), preview any week with every weight worked out, and export a PDF log or Excel workbook. Below it, a filterable directory of well-known programs to explore.

## Live Site

[Open First Principles Fitness](https://mpbunce.github.io/First-Principles-Fitness/)

Tabs can be linked directly: `#tdee`, `#food`, `#lifting`.

## Overview

A static site that runs entirely in the browser. There's nothing to install and no build step.

- `index.html`: page markup for all three tabs
- `css/styles.css`: all styles
- `js/tabs.js`: tab switching (`#tdee`, `#food`, `#lifting`)
- `js/tdee.js`: TDEE and macro calculator
- `js/foods.js`: shared food table (nutrition, aisle, diet flags)
- `js/meal-plan.js`: meal planner, 7-day PDF, plan-to-goal PDF and copy-as-text
- `js/food-list.js`: searchable, sortable food list
- `js/build-day.js`: build your own day from the food table
- `js/lifting.js`: lifting programs, weekly plan, PDF and Excel export, program directory
- `js/persist.js`: saves inputs in the browser (`localStorage`)

To preview locally, serve the folder (for example `python3 -m http.server`) rather than opening the file directly, so saved inputs work.

## TODO

- Confirm that the cardio programming is as expected.
