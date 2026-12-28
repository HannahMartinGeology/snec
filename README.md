# Sierra Nevada Earthquake Consortium website

A website template for GitHub Pages. GitHub builds and hosts it, so there is nothing to install and no server to run. All editing can be done in a web browser on github.com.

**Passing this site to someone else?** See [HANDOVER.md](HANDOVER.md).

## Put it online

1. On GitHub, create a new **public** repository, for example `snec`. (GitHub's free plan only hosts websites from public repositories.)
2. Open the new repository, choose **uploading an existing file**, and drag in everything *inside* this folder, including the folders that start with an underscore. Click **Commit changes**.
3. Go to **Settings**, then **Pages**. Set **Source** to **Deploy from a branch**, choose the `main` branch and the `/ (root)` folder, and click **Save**.
4. The site's address appears on the same page after a few minutes.

## Change the content

Open a file on github.com, click the pencil icon, edit, and click **Commit changes**. The site usually updates within a few minutes.

| To change | Edit |
|---|---|
| Mailing list link (`mailing_list`), name, email, address, search engine setting, earthquake panel | `_config.yml` |
| Home page text | `_data/home.yml` |
| Programs | `_data/programs.yml` |
| Member profiles | `_data/members.yml` |
| Working groups (page and menu) | `_data/groups.yml` |
| Resources list on "About" | `_data/entities.yml` |
| Executive committee | `_data/people.yml` |
| Upcoming events | `_data/events.yml` |
| Recent events | `_data/past_events.yml` |
| Event Response Plan | `event-response-plan.html` |
| Links on "Be prepared" | `_data/resources.yml` |
| Earthquake map and table on "About" | `past_earthquakes` in `_config.yml` (smallest magnitude, first year). `_data/past_earthquakes.yml` is a short backup list, shown only if the USGS is unavailable. |
| Slim band of links at the very top | `_data/top_navigation.yml` |
| Main tabs in the large banner | `_data/navigation.yml` |
| Partner With Us, Directory, For Journalists, Support SNEC pages | `partner-with-us.html`, `directory.html` (names come from `_data/members.yml`), `journalists.html`, `support.html` |
| Home page photo, "Latest" strip, numbers, "Who we serve" boxes | `_data/home.yml` |
| Who we serve, Publications, Partners, How to join, Code of conduct pages | `about/` folder; publications in `_data/publications.yml`, partner logos in `_data/partners.yml` |
| Earthquake questions (FAQ) | `_data/faq.yml` |
| News | Add a file to `_posts`, named like `2027-02-15-spring-workshop.md`. Copy an existing one to start. |
| Other page text | `about.html`, `prepare.html`, `contact.html` and so on |
| Colors | The list at the top of `assets/css/style.css` |
| Logo | `assets/images/logo-white.svg` (top of every page; `logo.svg` is the blue version for other uses) and `assets/images/favicon.svg` (browser tab) |
| Picture shown when the site is shared | `assets/images/social-card.png` (1200 by 630 pixels) |

To add a member photo, open `assets/images/members`, choose **Add file** then **Upload files**, and put the file name in that person's `photo` line in `_data/members.yml`. Get each person's permission first, because the site is public.

In `.yml` files, keep the spacing at the start of each line, and keep quotation marks around text that contains a colon or starts with a bracket. If the site stops updating after an edit, look at the **Actions** tab for the error, then fix or undo the last change.

## Before launch

- [ ] Replace all text in `[brackets]`. Look through the files in `_data`, then `_config.yml`, `about.html`, `members.html`, `event-response-plan.html` and `_posts`.
- [ ] Replace `contact@example.org` in `_config.yml`.
- [ ] Have the consortium review the mission, programs and membership wording. It was written as a starting point, not taken from an official source.
- [ ] Set `draft: false` in `_config.yml`. This lets search engines list the site.

## What it relies on

- Earthquake data comes live from the [USGS earthquake catalog](https://earthquake.usgs.gov/fdsnws/event/1/), which needs no account or key. If it is unavailable, visitors see a message and a link to the USGS map.
- There are no analytics, cookies or other outside services. The Archivo font is included, under the license in `assets/fonts`.

The code is under the [MIT license](LICENSE).
