# A garden of resolutions

Interactive data app for the New Year's resolutions tweet dataset. It covers US tweets tagged #NewYearsResolution from 21 December 2014 to 2 January 2015. The app is a static site that runs on GitHub Pages and can be shown inside a Tableau dashboard.

Each flower is one resolution category. Its four petals are the US regions:

- **Petal length:** the share of that region's tweets in the category.
- **Petal colour:** the region's share of the category.
- **Stem height:** the share of the category's tweets posted on 31 December or 1 January.

Hover a petal or a flower for a short summary. Click for a side panel with the region table, the gender split, tweets per day and five sample tweets. Use the chips to focus on a region or to show only tweets by women or men. The sun and moon button changes between dark and light mode.

## Files

- `index.html`: page shell
- `app.js`: rendering and interaction (plain JavaScript, no build step, no dependencies)
- `styles.css`: styling, with the dark and light colour sets
- `data.json`: the aggregated data (all tweets, women only and men only), with the sample tweets
- `.nojekyll`: tells GitHub Pages to serve the files as they are

## Run locally

`fetch` needs a web server. Do not double-click `index.html`. Open it through a server:

```
python -m http.server 8000
```

Then visit http://localhost:8000.

## Deploy to GitHub Pages

1. Push these files to the root of a GitHub repository (branch `main`).
2. In the repository, go to Settings > Pages.
3. Under "Build and deployment", choose "Deploy from a branch", select `main` and `/ (root)`, then Save.
4. After a minute the site is live at `https://<your-username>.github.io/<repository-name>/`.

## Bring it into Tableau

1. Open a dashboard in Tableau Desktop or in Tableau Cloud web authoring.
2. Drag a **Web Page** object from the Objects pane onto the dashboard.
3. Paste the GitHub Pages URL from step 4 above.
4. Give the object at least 1,100 px of width and 1,100 px of height, so the garden and the side panel have space.

On Tableau Server or Tableau Cloud, an administrator must allow web page objects for the site. If the object stays blank, ask your administrator to check this setting.

## Data

Source: `New_Year_Resolutions.csv` (5,002 tweets). The `tweet_id` and `retweet_count` columns are not used. The tweet text was cleaned: broken emoji and apostrophe characters, HTML entities and t.co links were removed. Sample tweets with profanity are left out, and duplicate tweets are removed from the signature words.

## Fonts

The page uses Gabriola for titles, Sitka Text for reading text, Arial for labels and buttons, and Bahnschrift for numbers. Gabriola, Sitka Text and Bahnschrift come with Windows. On other systems the browser shows fallback fonts (Segoe Script or Palatino, Georgia and system sans-serif).
