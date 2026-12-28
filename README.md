# Summons Partner+ for GitHub Pages

The website runs as static files. Open `index.html` after extracting the ZIP to preview it locally. No package install, server, API key, database, or build command is required.

## Publish

1. Extract the ZIP. Commit the contents of this folder, including `.nojekyll`, to the publishing branch. Place `index.html` at the top of the chosen publishing folder with `assets/`, `terms/`, `support/`, `site.css`, `site.js`, and `navigation.js` beside it. Keep existing domain and verification files, such as `CNAME` or `app-ads.txt`, if present.
2. In the repository, open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**. Choose your branch and **/(root)** or **/docs** to match where you put the files, then save.
3. After the Pages deployment succeeds, open the URL GitHub provides. Check both store links, the mobile menu and the support and privacy links. Relative paths support both a project URL and a root domain. This ZIP leaves custom-domain settings alone.
4. For social sharing, replace the relative `og:image` value with the full public URL of `assets/social.jpg` once the destination is known.

The site is an informational product showcase. The store buttons open Apple or Google. All demo input stays in the current browser tab. The website has no sign-in, payment processing, analytics scripts or live payroll connection. GitHub’s service policies and access logs still apply.

## Phone transfer support

- `support/#transfer` opens the list of guides.
- `support/#android-to-iphone` opens the Android transfer code and iPhone import steps.
- `support/#iphone-to-android` opens the iPhone export and Android password steps.
- `support/#what-transfers` explains supported records and exclusions.

Keep these links stable when updating the help text. The guides reflect Android Build 42 and iPhone Build 52. Recheck the labels after app updates. Transfers happen in the apps. The website does not accept files, passwords or codes.

## Feature slideshow

The homepage advances to the next feature every six seconds. The orange line shows elapsed time. The button at the lower left pauses or resumes playback. Selecting a tab, swiping the phone or opening the full preview stops rotation until the visitor presses Play. When the page is hidden or the preview scrolls away, playback waits. Visitors who prefer reduced motion can start the tour manually.

## App Store reviews

The six reviews start rotating once the quotes are in view. Each gets six seconds, or eight seconds for quotes over eight words. Tap Pause to freeze the orange line. Swipe, select a line or use the arrow keys to choose a review and stop autoplay. Press Play to resume. The homepage features and the reviews have independent controls. Both respect reduced motion and pause offscreen.

## Maintenance

- The U.S. App Store rating, count and six selected excerpts in `index.html` were checked on December 27, 2026. These are static selections. Compare them with [Apple’s reviews](https://apps.apple.com/us/app/summons-partner/id1329409724?see-all=reviews) when refreshing the website. Outcastkid93 and Imr931 appear by review title. The other four quotes are from the review text. An ellipsis marks the shortened excerpt from Saunders235. Preserve the reviewer names, dates and exact wording. Update the visible rating and its accessible label together.
- To add another review, copy a `figure` inside `.voices` and update the quote, reviewer, date and `datetime` attribute. The browser builds the controls from those entries.
- The iPhone previews use app artwork, a captured precinct map and rendered screen layouts. The sample tour in `site.js` contains ten illustrative entries and a sample schedule. The ESS demo includes illustrative pay and time bank figures. It never connects to payroll. To revise the five borough scenes, see `boroughs` in `site.js`.
- The dedicated support page lives at `support/`. The answers and search keywords are in `support/index.html`. Keep question IDs stable so shared links continue to work. Search runs locally. Email links open the visitor’s mail app with an editable draft addressed to summonspartner@gmail.com. No form data is collected. Only `terms/` redirects to the existing Arttica terms and privacy policy.
- Before replacing a live site, keep the existing release or commit available for rollback. For a dedicated Pages update, reverting the publish commit restores the previous files.

## References

- [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- [US App Store](https://apps.apple.com/us/app/summons-partner/id1329409724)
- [Google Play](https://play.google.com/store/apps/details?id=com.summon.summons)
- [New York DMV charge codes](https://dmv.ny.gov/tickets/traffic-violation-charge-code-table)
- [U.S. App Store ratings and reviews](https://apps.apple.com/us/app/1329409724?platform=iphone&see-all=reviews)
- [Terms and privacy](https://arttica.is/terms)

The two font licenses are in the assets folder.
