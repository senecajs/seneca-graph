![Seneca](http://senecajs.org/files/assets/seneca-logo.png)
> A [Seneca.js](http://senecajs.org) plugin

# @seneca/graph

[![npm version](https://img.shields.io/npm/v/@seneca/graph.svg)](https://npmjs.com/package/@seneca/graph)
[![build](https://github.com/senecajs/seneca-graph/actions/workflows/build.yml/badge.svg)](https://github.com/senecajs/seneca-graph/actions/workflows/build.yml)
[![Known Vulnerabilities](https://snyk.io/test/github/senecajs/seneca-graph/badge.svg)](https://snyk.io/test/github/senecajs/seneca-graph)

| ![Voxgig](https://www.voxgig.com/res/img/vgt01r.png) | This open source module is sponsored and supported by [Voxgig](https://www.voxgig.com). |
|---|---|

## Install

```sh
npm install seneca@^4 @seneca/entity @seneca/graph
```

Needs Seneca 4, `@seneca/entity` 29 and Node.js 24 or later. Seneca 3
users stay on `@seneca/graph@0.5`.

## Quick Example

Relations are stored as `graph/<name>` entities, so load `@seneca/entity`
first. It keeps entities in memory unless you add a store.

```js
const Seneca = require('seneca')

async function run() {
  const seneca = Seneca()
    .use('@seneca/entity')
    .use('@seneca/graph', {
      graph: {
        // A graph named `number`, whose nodes refer to `qaz/number` entities.
        number: {
          entity: 'qaz/number',
          rel: {
            lessthan: { kind: 'dag' }
          }
        }
      }
    })

  await seneca.ready()

  // 0 < 1 and 1 < 2
  await seneca.post('role:graph,add:rel,graph:number,rel:lessthan', {
    from: 'n0', to: 'n1'
  })
  await seneca.post('role:graph,add:rel,graph:number,rel:lessthan', {
    from: 'n1', to: 'n2'
  })

  const tree = await seneca.post('role:graph,tree:rel,graph:number', {
    rel: 'lessthan', from: 'n0', depth: 2
  })

  console.log(tree.c[0].t, tree.c[0].c[0].t) // n1 n2

  await seneca.close()
}

run()
```

## More Examples

See [test/](test/) for more usage examples.

## Motivation

Graph data structure plugin for Seneca microservices.

## Support

If you're using this module and need help, you can:

- Post a [github issue](https://github.com/senecajs/seneca-graph/issues)
- Tweet to [@senecajs](http://twitter.com/senecajs)
- Ask on the [Gitter](https://gitter.im/senecajs/seneca)

## API

<!--START:options-->


## Options

* `maxdepth` : number <i><small>22</small></i>
 : Global maximum depth of traversal.
* `graph` : object
 : Graph definitions by name: `entity` is the canon of the entities that the nodes refer to, and `rel` holds the relations by name, each with a `kind`.


<!--END:options-->

<!--START:action-list-->


## Action Patterns

* [role:graph,add:rel](#-rolegraphaddrel-)
* [role:graph,list:rel](#-rolegraphlistrel-)
* [role:graph,tree:rel](#-rolegraphtreerel-)


<!--END:action-list-->

<!--START:action-desc-->


## Action Descriptions

### &laquo; `role:graph,add:rel` &raquo;

Add a directed relation between two nodes in a given graph.




#### Examples



* `role:graph,add:rel,graph:number,rel:lessthan,add:rel,from:<from-id>,to:<to-id>`
  * Idempotently add a pair of nodes to  _number_ graph connected by directed relation _lessthan_ with `from-id` and `to-id` referencing external entity identifiers as per graph definition in options.

#### Parameters


* __graph__ : _string_ : The name of the graph.
* __rel__ : _string_ : The name of the relation.
* __from__ : _string_ : From-side entity identifier.
* __to__ : _string_ : To-side entity identifier.




#### Replies With


```
{
  from: '_from_ parameter, as provided',
  to: '_to_ parameter, as provided',
  rel: '_rel_ parameter, as provided',
  graph: '_graph_ parameter, as provided',
  node: {
    f: 'from-side entity identifier',
    t: 'to-side entity identifier',
    r: 'relation name',
    id: 'internal graph node identifier'
  }
}
```


----------
### &laquo; `role:graph,list:rel` &raquo;

List nodes connected by a given relation.




#### Examples



* `role:graph,list:rel,graph:number,rel:lessthan,list:rel`
  * List all nodes in  _number_ graph connected by directed relation _lessthan_

* `role:graph,list:rel,graph:number,rel:lessthan,list:rel,from:<from-id>`
  * List all nodes in  _number_ graph connected by directed relation _lessthan_ with given `from-id`

* `role:graph,list:rel,graph:number,rel:lessthan,list:rel,to:<to-id>`
  * List all nodes in  _number_ graph connected by directed relation _lessthan_ with given `to-id`

* `role:graph,list:rel,graph:number,rel:lessthan,list:rel,to:<to-id>,entity:from`
  * List all nodes in  _number_ graph connected by directed relation _lessthan_ with given `to-id`, loading and including referenced from-side entities

* `role:graph,list:rel,graph:number,rel:lessthan,list:rel,entity:to`
  * List all nodes in  _number_ graph connected by directed relation _lessthan_, loading and including referenced to-side entities

#### Parameters


* __graph__ : _string_ : The name of the graph.
* __rel__ : _string_ : The name of the relation.
* __from__ : _string_ (optional) : From-side entity identifier.
* __to__ : _string_ (optional) : To-side entity identifier.
* __entity__ : _string_ (optional) : Entity side to load. Values: _from_, _to_, _both_.




#### Replies With


```
{
  from: '_from_ parameter, as provided',
  to: '_to_ parameter, as provided',
  rel: '_rel_ parameter, as provided',
  graph: '_graph_ parameter, as provided',
  list: [
    {
      f: 'from-side entity identifier',
      t: 'to-side entity identifier',
      r: 'relation name',
      id: 'internal graph node identifier',
      fe: 'from-side entity',
      te: 'to-side entity'
    },
    '...'
  ]
}
```


----------
### &laquo; `role:graph,tree:rel` &raquo;

Load tree of nodes connected by given relation.




#### Examples



* `role:graph,tree:rel,graph:number,rel:lessthan,from:<from-id>`
  * Load tree of nodes from _number_ graph connected by directed relation _lessthan_ with `from-id` nodes at first level, to default depth of 1.

* `role:graph,tree:rel,graph:number,rel:lessthan,from:<from-id>,depth:2,entity:to`
  * Load tree of nodes from _number_ graph connected by directed relation _lessthan_ with `from-id` nodes at first level, to depth 2, loading and returning referenced to-side entities.

#### Parameters


* __graph__ : _string_ : The name of the graph.
* __rel__ : _string_ : The name of the relation.
* __from__ : _string_ (optional) : From-side entity identifier.
* __to__ : _string_ (optional) : To-side entity identifier.
* __depth__ : _number_ (optional, default: `1`) : Depth of graph to traverse.
* __entity__ : _string_ (optional) : Entity side to load. Values: _from_, _to_, _both_.




#### Replies With


```
{
  from: '_from_ parameter, as provided',
  to: '_to_ parameter, as provided',
  rel: '_rel_ parameter, as provided',
  graph: '_graph_ parameter, as provided',
  c: [
    {
      f: 'from-side entity identifier',
      t: 'to-side entity identifier',
      r: 'relation name',
      id: 'internal graph node identifier',
      fe: 'from-side entity',
      te: 'to-side entity',
      c: [
        '{ ...connected-nodes... }'
      ]
    },
    '...connected-nodes...'
  ]
}
```


----------


<!--END:action-desc-->

## Contributing

The [Senecajs org](https://github.com/senecajs/) encourages open participation. If you feel you can help in any way, be it with documentation, examples, extra testing, or new features please get in touch.

### Running tests

```sh
npm run test
```
## Background

Provides graph data structure operations as Seneca action patterns.
