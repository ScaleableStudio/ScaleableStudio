# Rollback: Domain Purchase Terms, section 1 (2026-12-26)

Ken 2026-12-26: section 1 changed to match the Domain Store seller line; the old version is kept here in case it has to come back.
This folder is outside `home/`, so GitHub Pages never publishes it.

**Old (live 2026-12-23 to 2026-12-26), "Last updated: December 23, 2026":**
> You are buying the domain name from SCALABLE STUDIO SYSTEM LLC, a Florida limited liability company operating from North Carolina as Scalable Studio System. Domains are sold by Scalable Studio System on behalf of the registered owner.

**New, "Last updated: December 26, 2026":**
> Domains are offered for sale through Ann Boland, owner of SCALABLE STUDIO SYSTEM LLC, a Florida limited liability company operating from North Carolina as Scalable Studio System.

## To roll back
Copy the saved page over the live one on a branch, then PR and merge (merging to main publishes):

```
cp rollback/2026-12-26-domain-purchase-terms/index.html home/legal/domain-store/domain-purchase-terms/index.html
```

The saved page is the full page as it was at main e1be014 (it carries the "Domain Store" menu link, PR #14). If the page has changed since, put back only the paragraph and date above.
