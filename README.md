# Personal Website

Source for [emmettnormand.com](https://emmettnormand.com/), served by GitHub Pages from the `main` branch.

It's a plain static site: no build step, no framework. Edit the files and push.

```
index.html                 all page content
assets/css/site.css        styles
assets/js/github-tools.js  optional extras: in-page tool previews, live GitHub stats, "More on GitHub" list
assets/fonts/              Archivo (self-hosted, SIL Open Font License)
assets/img/                portrait, social preview image, tool figures
Emmett_Normand_Resume.pdf  linked from the header and the call-to-action
CNAME                      custom domain
```

## Showing GitHub tools

The **Tools I've built** section has one `<article class="tool" data-repo="RepoName">` per featured project.

- To feature another repo, copy an existing article, change the text and links, and set `data-repo` to the repo's exact name so its stars and last-updated date load from GitHub.
- For a tool that runs in the browser (published with GitHub Pages), keep the **Try it here** button and point `data-embed` at its Pages URL. It loads the app inside the page only when clicked.
- Any other public, non-fork repo that isn't featured shows up automatically under **More on GitHub**. To keep one off that list, add its name to `HIDE` at the top of `assets/js/github-tools.js`.

Everything still reads fine with JavaScript off; the script only adds the extras.

## Preview locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```
