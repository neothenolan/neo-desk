# Neo Desk

Private local notes, diary, to-do, ideas, goals, school work, calendar, and search dashboard.

## Run locally

```cmd
npm install
npm run dev
```

Then open the local link shown in the terminal.

## PIN

```text
4422
```

## Storage

Neo Desk stores everything locally in your browser using localStorage:

- `neoDeskEntries`
- `neoDeskTodos`
- `neoDeskUnlocked`
- `neoDeskLastActivity`

There is no backend, no account, no cloud sync, and no external database.

This version is plain HTML/CSS/JavaScript through Vite, so it does not rely on React rendering before the lock screen appears.
