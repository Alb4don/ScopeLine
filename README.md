### `Overview`

- Each query is shown with the operators it uses and a short statement of what it is meant to find, so the output can be read, questioned and adapted instead of being pasted blindly.
- Everything runs client-side. There is no backend or telemetry, and the Content Security Policy applied to production builds blocks the page's own scripts from making network requests.
- Only the selected filters are written to localStorage;
- The application is written in plain JavaScript modules, HTML and CSS, with no runtime dependencies; Vite, Vitest, fast check and Playwright are used only for development.
- Query templates are data, held in versioned modules under **src/templates/modules** and validated against a schema when they are registered.
- Adding a category or operator therefore means writing a module and listing it in **src/templates/index.js**, without changing the engine.

  <img width="1253" height="636" alt="Search" src="https://github.com/user-attachments/assets/079da1de-1346-4dae-ad69-fcd4acf5bd4a" />


### `Use`

- To run it locally:

        npm ci
        npm run build
        npm run preview

### `Build`

- Requires Node.js 22.22.2 or later. The exact version used is in `.nvmrc`.

        npm ci
        npm run lint
        npm run test:coverage
        npm run build

- The output is in `dist/`. Every file in it is static. Serve it over HTTPS, because browsers allow clipboard access only in secure contexts (`localhost` also counts).
- Try the production build locally, with the production headers:

        npm run preview

- Opening `dist/index.html` from the file system does not work, because browsers do not load ES modules from `file://`.

### `Nginx`

- Replace `scopeline.example` and the certificate paths in `deploy/nginx.conf` first.

        sudo mkdir -p /var/www/scopeline
        sudo cp -r dist/. /var/www/scopeline/
        sudo cp deploy/security-headers.conf /etc/nginx/snippets/scopeline-headers.conf
        sudo cp deploy/nginx.conf /etc/nginx/conf.d/scopeline.conf
        sudo nginx -t
        sudo systemctl reload nginx

- Nginx does not inherit `add_header` into a `location` that sets its own. Include the snippet in any location you add.
- From nginx 1.25.1, `listen ... http2` logs a deprecation warning. On those versions, remove `http2` from the `listen` lines and add `http2 on;` to the server block.

### `Apache`

- Replace `scopeline.example` and the certificate paths in `deploy/apache.conf` first.

        sudo mkdir -p /var/www/scopeline
        sudo cp -r dist/. /var/www/scopeline/
        sudo cp deploy/apache.conf /etc/apache2/sites-available/scopeline.conf
        sudo a2enmod ssl headers
        sudo a2ensite scopeline
        sudo apache2ctl configtest
        sudo systemctl reload apache2

### `Other Hosts`

- The app expects to be served from the root of a domain. For a subfolder, set `base` in `vite.config.js` and change the favicon path.
- The build writes the content security policy into a `<meta>` tag, so it applies even where you cannot set headers.
- These protections need real response headers:

        - `frame-ancestors` (clickjacking)
        - `X-Content-Type-Options`
        - `Permissions-Policy`
        - `Cross-Origin-Opener-Policy`
        - `Referrer-Policy` (search links also set `noreferrer` themselves)

- If the host supports custom headers, copy the values from `config/security-policy.js`.

### `Check a deployment`

            curl -sI https://scopeline.example/ | grep -iE 'content-security|referrer|nosniff|permissions'
            curl -sI https://scopeline.example/assets/missing.js | grep -i cache-control

- The first command should show all four headers. The second must not show `immutable`.

### `Add a category or operator`

- Create a file in `src/templates/modules/` that exports a module. Use `filetype.js` as a model.
- Add it to `MODULES` in `src/templates/index.js`.
- Run `npm test`. Registration fails if the module breaks the schema, reuses an id or targets restricted content.


### `Disclaimer`

- It is intended for the reconnaissance stage of authorised security assessments, for auditing what your own organisation has exposed to search engines.
- Use on assets you own or have written permission to assess.
- This author is not responsible for the misuse of the tool.
