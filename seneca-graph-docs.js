/* Copyright (c) 2019 voxgig and other contributors, MIT License */
'use strict'

// Documentation of the messages, attached to the action functions for
// @seneca/doc. The `validate` rules describe the parameters: Seneca does not
// validate messages with them. `valid` holds the Shape builders of Seneca.
module.exports = ({ valid }) => ({
  add_rel: {
    desc: 'Add a directed relation between two nodes in a given graph.',
    examples: {
      'graph:number,rel:lessthan,add:rel,from:<from-id>,to:<to-id>':
        'Idempotently add a pair of nodes to  _number_ graph connected by directed relation _lessthan_ with `from-id` and `to-id` referencing external entity identifiers as per graph definition in options.',
    },
    validate: {
      graph: valid.Required(String).Describe('The name of the graph.'),
      rel: valid.Required(String).Describe('The name of the relation.'),
      from: valid.Required(String).Describe('From-side entity identifier.'),
      to: valid.Required(String).Describe('To-side entity identifier.'),
    },
    reply_desc: {
      from: '_from_ parameter, as provided',
      to: '_to_ parameter, as provided',
      rel: '_rel_ parameter, as provided',
      graph: '_graph_ parameter, as provided',
      node: {
        f: 'from-side entity identifier',
        t: 'to-side entity identifier',
        r: 'relation name',
        id: 'internal graph node identifier',
      },
    },
  },

  list_rel: {
    desc: 'List nodes connected by a given relation.',
    examples: {
      'graph:number,rel:lessthan,list:rel':
        'List all nodes in  _number_ graph connected by directed relation _lessthan_',
      'graph:number,rel:lessthan,list:rel,from:<from-id>':
        'List all nodes in  _number_ graph connected by directed relation _lessthan_ with given `from-id`',
      'graph:number,rel:lessthan,list:rel,to:<to-id>':
        'List all nodes in  _number_ graph connected by directed relation _lessthan_ with given `to-id`',
      'graph:number,rel:lessthan,list:rel,to:<to-id>,entity:from':
        'List all nodes in  _number_ graph connected by directed relation _lessthan_ with given `to-id`, loading and including referenced from-side entities',
      'graph:number,rel:lessthan,list:rel,entity:to':
        'List all nodes in  _number_ graph connected by directed relation _lessthan_, loading and including referenced to-side entities',
    },
    validate: {
      graph: valid.Required(String).Describe('The name of the graph.'),
      rel: valid.Required(String).Describe('The name of the relation.'),
      from: valid.Skip(String).Describe('From-side entity identifier.'),
      to: valid.Skip(String).Describe('To-side entity identifier.'),
      entity: valid
        .Skip(valid.Check(/^(from|to|both)$/, String))
        .Describe('Entity side to load. Values: _from_, _to_, _both_.'),
    },
    reply_desc: {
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
          te: 'to-side entity',
        },
        '...',
      ],
    },
  },

  load_tree: {
    desc: 'Load tree of nodes connected by given relation.',
    examples: {
      'graph:number,rel:lessthan,from:<from-id>':
        'Load tree of nodes from _number_ graph connected by directed relation _lessthan_ with `from-id` nodes at first level, to default depth of 1.',
      'graph:number,rel:lessthan,from:<from-id>,depth:2,entity:to':
        'Load tree of nodes from _number_ graph connected by directed relation _lessthan_ with `from-id` nodes at first level, to depth 2, loading and returning referenced to-side entities.',
    },
    validate: {
      graph: valid.Required(String).Describe('The name of the graph.'),
      rel: valid.Required(String).Describe('The name of the relation.'),
      from: valid.Skip(String).Describe('From-side entity identifier.'),
      to: valid.Skip(String).Describe('To-side entity identifier.'),
      depth: valid.Default(1).Describe('Depth of graph to traverse.'),
      entity: valid
        .Skip(valid.Check(/^(from|to|both)$/, String))
        .Describe('Entity side to load. Values: _from_, _to_, _both_.'),
    },
    reply_desc: {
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
          c: ['{ ...connected-nodes... }'],
        },
        '...connected-nodes...',
      ],
    },
  },
})
