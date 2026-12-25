# Changes

## 0.6.0 2026-12-25

First entry of this change log. Earlier versions are on npm and in the git
history.

* Seneca 4: the peer dependency is `seneca` `^4.0.0` (0.5.0 had no peer and
  was tested on Seneca 3). Seneca 3 users stay on `@seneca/graph@0.5`.
* New peer dependency `@seneca/entity` `^29.0.0`: relations are stored as
  `graph/<name>` entities. Load it by its full name:
  `seneca.use('@seneca/entity')`. `seneca-promisify` is no longer needed.
* Node.js 24 or later (`engines.node` `>=24`).
* `@hapi/joi` is no longer a dependency (B2). The option defaults are built
  with the `valid` builders that Seneca passes: `defaults` is a function of
  `{ valid }`. The rules are the same as before, except where the next items
  say otherwise.
* The `graph` option is declared in the plugin defaults, so Seneca checks it.
  An invalid graph definition stops the plugin with `invalid_plugin_option`
  and the path of the wrong value (was `plugin_define_failed` with a Joi
  message). `graph: false` and `graph: ''`, which were read as no graph, are
  rejected too. `graph: null` still means no graph.
* Unknown top-level options are rejected with `invalid_plugin_option`.
  Seneca 3 ignored them.
* `maxdepth` still converts a decimal string to a number. `true`, `false` and
  `Infinity`, which Joi refused, are now read as 1, 0 and no limit.
* Fix: a graph definition without `rel` is a graph without relations. It
  stopped the plugin with `Cannot convert undefined or null to object`.
* Fix: `maxdepth` applies to its own Seneca instance. It was kept in one
  variable for the whole process, so the instance that loaded last set the
  limit for all. `intern.MAXDEPTH` and `intern.graph_schema` are removed, and
  `intern.configure` no longer validates.
* `seneca-graph-docs.js` exports a function of `{ valid }`. As before, its
  `validate` rules describe the parameters, and messages are not checked with
  them.
* README: install line, a quick example that runs, the options, and parameter
  tables. The tables held dumps of Joi objects.
* The package holds only the files that `files` names, now with this change
  log. It shipped the tests, `package-lock.json` and `.travis.yml` before.
* Tests run on `node:test` with `node:assert/strict` and the line coverage
  threshold of 90% (was lab 22 and `@hapi/code`). The five tests are the
  same. New ones check every option rule, the `maxdepth` fix and the
  parameter rules. devDependencies: `seneca` `^4.0.0`, `@seneca/entity`
  `^29.0.0`, `seneca-plugin-validator` `^0.7.0` and `@seneca/doc` `^9.0.0`;
  `seneca-entity`, `seneca-promisify`, `seneca-doc` and `coveralls` are
  removed.
* `package-lock.json` is no longer committed, `.travis.yml` is removed, and
  the repository has an `.nvmrc` that selects Node.js 24.
