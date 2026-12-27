# Summons Partner+ for GitHub Pages

The website runs as static files. Open `index.html` after extracting the ZIP to preview it locally. No package install, server, API key, database, or build command is required.

## Publish

1. Extract the ZIP. Commit the contents of this folder, including `.nojekyll`, to the publishing branch. Place `index.html` at the top of the chosen publishing folder with `assets/`, `terms/`, `support/`, `site.css`, and `site.js` beside it. Keep existing domain and verification files, such as `CNAME` or `app-ads.txt`, if present.
2. In the repository, open **Settings → Pages**. Under **Build and deployment**, select **Deploy from a branch**. Choose your branch and **/(root)** or **/docs** to match where you put the files, then save.
3. After the Pages deployment succeeds, open the URL GitHub provides. Check both store links, the mobile menu and the support and privacy links. Relative paths support both a project URL and a root domain. This ZIP leaves custom-domain settings alone.
4. For social sharing, replace the relative `og:image` value with the full public URL of `assets/social.jpg` once the destination is known.

The site is an informational product showcase. The store buttons open Apple or Google. All demo input stays in the current browser tab. The website has no sign-in, payment processing, analytics scripts or live payroll connection. GitHub’s service policies and access logs still apply.

## Maintenance

- The star rating and rating count in `index.html` are a static US App Store snapshot. Refresh both the text and accessible label together.
- The iPhone previews use app artwork, a captured precinct map and rendered screen layouts. The sample tour in `site.js` contains ten illustrative entries and a sample schedule. The ESS section uses example figures and is marked as a preview. Confirm the shipping version before changing that label.
- The legacy `terms/` and `support/` paths use static redirects to Arttica. Keep those paths available when updating the existing domain.
- Before replacing a live site, keep the existing release or commit available for rollback. For a dedicated Pages update, reverting the publish commit restores the previous files.

## References

- [GitHub Pages publishing sources](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- [US App Store](https://apps.apple.com/us/app/summons-partner/id1329409724)
- [Google Play](https://play.google.com/store/apps/details?id=com.summon.summons)
- [New York DMV charge codes](https://dmv.ny.gov/tickets/traffic-violation-charge-code-table)
- [Arttica support](https://arttica.is/support/) and [terms and privacy](https://arttica.is/terms)

The two font licenses are in the assets folder.
