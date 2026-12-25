/* Copyright (c) 2019 voxgig and other contributors, MIT License */
'use strict'

const { test } = require('node:test')
const assert = require('node:assert/strict')

const PluginValidator = require('seneca-plugin-validator')
const Seneca = require('seneca')
const Plugin = require('..')

const g0 = {
  number: {
    entity: 'qaz/number',
    rel: {
      lessthan: {
        kind: 'dag',
      },
    },
  },
}

test('validate', PluginValidator(Plugin, module))

test('happy', async () => {
  var si = await seneca_instance({ graph: g0 }).ready()

  var zero = await si
    .entity('qaz/number')
    .data$({ id$: 'n0', n: 'zero', v: 0 })
    .save$()
  var one = await si
    .entity('qaz/number')
    .data$({ id$: 'n1', n: 'one', v: 1 })
    .save$()
  var two = await si
    .entity('qaz/number')
    .data$({ id$: 'n2', n: 'two', v: 2 })
    .save$()

  var out = await si.post('role:graph,add:rel,graph:number', {
    rel: 'lessthan',
    from: zero.id,
    to: one.id,
    __rid__: 'r0',
  })
  assert.deepEqual(out, {
    from: 'n0',
    to: 'n1',
    rel: 'lessthan',
    graph: 'number',
    node: { f: 'n0', t: 'n1', r: 'lessthan', id: 'r0' },
  })

  out = await si.post('role:graph,list:rel,graph:number', {
    rel: 'lessthan',
    from: zero.id,
  })

  assert.deepEqual(out.list, [{ f: 'n0', t: 'n1', r: 'lessthan', id: 'r0' }])

  out = await si.post('role:graph,list:rel,graph:number', {
    rel: 'lessthan',
    to: one.id,
  })

  assert.deepEqual(out.list, [{ f: 'n0', t: 'n1', r: 'lessthan', id: 'r0' }])

  out = await si.post('role:graph,add:rel,graph:number', {
    rel: 'lessthan',
    from: zero.id,
    to: two.id,
    __rid__: 'r1',
  })
  assert.deepEqual(out, {
    from: 'n0',
    to: 'n2',
    rel: 'lessthan',
    graph: 'number',
    node: { f: 'n0', t: 'n2', r: 'lessthan', id: 'r1' },
  })

  out = await si.post('role:graph,add:rel,graph:number', {
    rel: 'lessthan',
    from: one.id,
    to: two.id,
    __rid__: 'r2',
  })
  assert.deepEqual(out, {
    from: 'n1',
    to: 'n2',
    rel: 'lessthan',
    graph: 'number',
    node: { f: 'n1', t: 'n2', r: 'lessthan', id: 'r2' },
  })

  out = await si.post('role:graph,list:rel,graph:number', {
    rel: 'lessthan',
    to: zero.id,
  })
  assert.deepEqual(
    out.list.map((x) => x.f + '->' + x.t),
    [],
  )

  out = await si.post('role:graph,list:rel,graph:number', {
    rel: 'lessthan',
    to: one.id,
  })
  assert.deepEqual(
    out.list.map((x) => x.f + '->' + x.t),
    ['n0->n1'],
  )

  out = await si.post('role:graph,list:rel,graph:number', {
    rel: 'lessthan',
    to: two.id,
  })
  assert.deepEqual(
    out.list.map((x) => x.f + '->' + x.t),
    ['n0->n2', 'n1->n2'],
  )

  out = await si.post('role:graph,list:rel,graph:number', {
    rel: 'lessthan',
  })
  assert.deepEqual(
    out.list.map((x) => x.f + '->' + x.t),
    ['n0->n1', 'n0->n2', 'n1->n2'],
  )

  out = await si.post('role:graph,list:rel,graph:number,entity:to', {
    rel: 'lessthan',
    to: one.id,
  })
  out.list[0].te = out.list[0].te.toString()
  assert.deepEqual(out, {
    from: undefined,
    to: 'n1',
    rel: 'lessthan',
    graph: 'number',
    list: [
      {
        f: 'n0',
        t: 'n1',
        r: 'lessthan',
        id: 'r0',
        te: '$-/qaz/number;id=n1;{n:one,v:1}',
      },
    ],
  })

  out = await si.post('role:graph,list:rel,graph:number,entity:from', {
    rel: 'lessthan',
    to: two.id,
  })
  out.list[0].fe = out.list[0].fe.toString()
  out.list[1].fe = out.list[1].fe.toString()
  assert.deepEqual(out, {
    from: undefined,
    to: 'n2',
    rel: 'lessthan',
    graph: 'number',
    list: [
      {
        f: 'n0',
        t: 'n2',
        r: 'lessthan',
        id: 'r1',
        fe: '$-/qaz/number;id=n0;{n:zero,v:0}',
      },
      {
        f: 'n1',
        t: 'n2',
        r: 'lessthan',
        id: 'r2',
        fe: '$-/qaz/number;id=n1;{n:one,v:1}',
      },
    ],
  })

  out = await si.post('role:graph,tree:rel,graph:number', {
    rel: 'lessthan',
    from: zero.id,
  })

  assert.deepEqual(out, {
    c: [
      { f: 'n0', id: 'r0', r: 'lessthan', t: 'n1' },
      { f: 'n0', id: 'r1', r: 'lessthan', t: 'n2' },
    ],
    from: 'n0',
    graph: 'number',
    rel: 'lessthan',
  })

  out = await si.post('role:graph,tree:rel,graph:number', {
    rel: 'lessthan',
    from: zero.id,
    depth: 2,
  })

  assert.deepEqual(out, {
    c: [
      {
        f: 'n0',
        id: 'r0',
        r: 'lessthan',
        t: 'n1',
        c: [{ f: 'n1', id: 'r2', r: 'lessthan', t: 'n2' }],
      },
      { f: 'n0', id: 'r1', r: 'lessthan', t: 'n2', c: [] },
    ],
    from: 'n0',
    graph: 'number',
    rel: 'lessthan',
  })

  out = await si.post('role:graph,tree:rel,graph:number,entity:to', {
    rel: 'lessthan',
    from: zero.id,
  })
  out.c[0].te = out.c[0].te.toString()
  out.c[1].te = out.c[1].te.toString()
  assert.deepEqual(out, {
    from: 'n0',
    rel: 'lessthan',
    graph: 'number',
    c: [
      {
        f: 'n0',
        t: 'n1',
        r: 'lessthan',
        id: 'r0',
        te: '$-/qaz/number;id=n1;{n:one,v:1}',
      },
      {
        f: 'n0',
        t: 'n2',
        r: 'lessthan',
        id: 'r1',
        te: '$-/qaz/number;id=n2;{n:two,v:2}',
      },
    ],
  })

  // Perhaps not as useful, but test for completeness
  out = await si.post('role:graph,tree:rel,graph:number,entity:from', {
    rel: 'lessthan',
    from: zero.id,
  })
  out.c[0].fe = out.c[0].fe.toString()
  out.c[1].fe = out.c[1].fe.toString()
  assert.deepEqual(out, {
    from: 'n0',
    rel: 'lessthan',
    graph: 'number',
    c: [
      {
        f: 'n0',
        t: 'n1',
        r: 'lessthan',
        id: 'r0',
        fe: '$-/qaz/number;id=n0;{n:zero,v:0}',
      },
      {
        f: 'n0',
        t: 'n2',
        r: 'lessthan',
        id: 'r1',
        fe: '$-/qaz/number;id=n0;{n:zero,v:0}',
      },
    ],
  })

  out = await si.post('role:graph,tree:rel,graph:number,entity:both', {
    rel: 'lessthan',
    from: zero.id,
  })
  out.c[0].fe = out.c[0].fe.toString()
  out.c[1].fe = out.c[1].fe.toString()
  out.c[0].te = out.c[0].te.toString()
  out.c[1].te = out.c[1].te.toString()

  assert.deepEqual(out, {
    from: 'n0',
    rel: 'lessthan',
    graph: 'number',
    c: [
      {
        f: 'n0',
        t: 'n1',
        r: 'lessthan',
        id: 'r0',
        fe: '$-/qaz/number;id=n0;{n:zero,v:0}',
        te: '$-/qaz/number;id=n1;{n:one,v:1}',
      },
      {
        f: 'n0',
        t: 'n2',
        r: 'lessthan',
        id: 'r1',
        fe: '$-/qaz/number;id=n0;{n:zero,v:0}',
        te: '$-/qaz/number;id=n2;{n:two,v:2}',
      },
    ],
  })

  out = await si.post('role:graph,tree:rel,graph:number,entity:to', {
    rel: 'lessthan',
    from: zero.id,
    depth: 2,
  })

  out.c[0].te = out.c[0].te.toString()
  out.c[0].c[0].te = out.c[0].c[0].te.toString()
  out.c[1].te = out.c[1].te.toString()

  assert.deepEqual(out, {
    c: [
      {
        c: [
          {
            te: '$-/qaz/number;id=n2;{n:two,v:2}',
            f: 'n1',
            id: 'r2',
            r: 'lessthan',
            t: 'n2',
          },
        ],
        te: '$-/qaz/number;id=n1;{n:one,v:1}',
        f: 'n0',
        id: 'r0',
        r: 'lessthan',
        t: 'n1',
      },
      {
        c: [],
        te: '$-/qaz/number;id=n2;{n:two,v:2}',
        f: 'n0',
        id: 'r1',
        r: 'lessthan',
        t: 'n2',
      },
    ],
    from: 'n0',
    graph: 'number',
    rel: 'lessthan',
  })

  await si.close()
})

test('add-idempotent', async () => {
  var si = await seneca_instance({ graph: g0 }).ready()

  var zero = await si
    .entity('qaz/number')
    .data$({ id$: 'n0', n: 'zero', v: 0 })
    .save$()
  var one = await si
    .entity('qaz/number')
    .data$({ id$: 'n1', n: 'one', v: 1 })
    .save$()

  var out0 = await si.post('role:graph,add:rel,graph:number', {
    rel: 'lessthan',
    from: zero.id,
    to: one.id,
    __rid__: 'r0',
  })

  var out1 = await si.post('role:graph,add:rel,graph:number', {
    rel: 'lessthan',
    from: zero.id,
    to: one.id,
  })

  assert.deepEqual(out1, out0)

  await si.close()
})

test('global-maxdepth', async () => {
  var si = await seneca_instance({ maxdepth: 1, graph: g0 }).ready()

  var zero = await si
    .entity('qaz/number')
    .data$({ id$: 'n0', n: 'zero', v: 0 })
    .save$()
  var one = await si
    .entity('qaz/number')
    .data$({ id$: 'n1', n: 'one', v: 1 })
    .save$()
  var two = await si
    .entity('qaz/number')
    .data$({ id$: 'n2', n: 'two', v: 2 })
    .save$()

  var out = await si.post('role:graph,add:rel,graph:number', {
    rel: 'lessthan',
    from: zero.id,
    to: one.id,
    __rid__: 'r0',
  })
  out = await si.post('role:graph,add:rel,graph:number', {
    rel: 'lessthan',
    from: one.id,
    to: two.id,
    __rid__: 'r1',
  })

  out = await si.post('role:graph,tree:rel,graph:number', {
    rel: 'lessthan',
    from: zero.id,
    depth: 2, // overridden by global maxdepth option
  })

  // depth only goes to level 1
  assert.equal(out.c[0].c, undefined)

  await si.close()
})

test('intern.configure', async () => {
  var cfg = Plugin.intern.configure

  assert.deepEqual(cfg({}), {})

  assert.throws(() => cfg(null))
  assert.throws(() => cfg({ graph: 1 }))

  var graphdef = { g: { entity: 'a/b', rel: { r: { kind: 'dag' } } } }
  assert.deepEqual(cfg(graphdef), {
    g: { name: 'g', entity: 'a/b', rel: { r: { name: 'r', kind: 'dag' } } },
  })

  // The definition itself is not changed.
  assert.deepEqual(graphdef, {
    g: { entity: 'a/b', rel: { r: { kind: 'dag' } } },
  })
})

test('options', async () => {
  async function options(given) {
    var si = await seneca_instance(given).ready()
    var { maxdepth, graph } = si.find_plugin('seneca_graph').options
    await si.close()
    return { maxdepth, graph }
  }

  assert.deepEqual(await options(), { maxdepth: 22, graph: {} })
  assert.deepEqual(await options({}), { maxdepth: 22, graph: {} })
  assert.deepEqual(await options({ graph: {} }), { maxdepth: 22, graph: {} })
  assert.deepEqual(await options({ graph: null }), {
    maxdepth: 22,
    graph: null,
  })
  assert.deepEqual(await options({ graph: g0 }), { maxdepth: 22, graph: g0 })

  // Relations are optional.
  assert.deepEqual(await options({ graph: { g: { entity: 'a' } } }), {
    maxdepth: 22,
    graph: { g: { entity: 'a', rel: {} } },
  })

  assert.equal((await options({ maxdepth: 3 })).maxdepth, 3)
  assert.equal((await options({ maxdepth: 0 })).maxdepth, 0)
  assert.equal((await options({ maxdepth: '3' })).maxdepth, 3)

  // Loading the plugin does not change the options of the caller.
  assert.deepEqual(g0, {
    number: { entity: 'qaz/number', rel: { lessthan: { kind: 'dag' } } },
  })
})

test('invalid-options', async () => {
  async function invalid(given) {
    var errs = []
    var si = Seneca({ debug: { undead: true } })
      .test((err) => errs.push(err), 'silent')
      .use('@seneca/entity')
      .use(Plugin, given)
    await si.ready()
    await si.close()

    assert.deepEqual(
      errs.map((err) => err.code),
      ['invalid_plugin_option'],
      JSON.stringify(given),
    )
    return errs[0].message
  }

  var rel = { r: { kind: 'dag' } }

  for (var [given, path] of [
    [{ maxdepth: 'abc' }, 'maxdepth'],
    [{ maxdepth: '' }, 'maxdepth'],
    [{ maxdepth: null }, 'maxdepth'],
    [{ maxdepth: NaN }, 'maxdepth'],
    [{ maxdepth: [] }, 'maxdepth'],
    [{ graph: 1 }, 'graph'],
    [{ graph: [] }, 'graph'],
    [{ graph: { g: null } }, 'graph.g'],
    [{ graph: { g: 1 } }, 'graph.g'],
    [{ graph: { g: { rel } } }, 'graph.g.entity'],
    [{ graph: { g: { rel, entity: '' } } }, 'graph.g.entity'],
    [{ graph: { g: { rel, entity: 1 } } }, 'graph.g.entity'],
    [{ graph: { g: { rel, entity: 'a', x: 1 } } }, 'graph.g'],
    [{ graph: { g: { entity: 'a', rel: null } } }, 'graph.g.rel'],
    [{ graph: { g: { entity: 'a', rel: { r: {} } } } }, 'graph.g.rel.r.kind'],
    [
      { graph: { g: { entity: 'a', rel: { r: { kind: '' } } } } },
      'graph.g.rel.r.kind',
    ],
    [
      { graph: { g: { entity: 'a', rel: { r: { kind: 1 } } } } },
      'graph.g.rel.r.kind',
    ],
    [
      { graph: { g: { entity: 'a', rel: { r: { kind: 'k', x: 1 } } } } },
      'graph.g.rel.r',
    ],
    [{ not_an_option: 1 }, 'not_an_option'],
  ]) {
    assert.ok((await invalid(given)).includes(`"${path}"`), path)
  }
})

test('maxdepth-per-instance', async () => {
  var shallow = await seneca_instance({ maxdepth: 1, graph: g0 }).ready()

  // Another instance in the same process, with another limit.
  var deep = await seneca_instance({ maxdepth: 3, graph: g0 }).ready()

  for (var [from, to] of ['01', '12', '23']) {
    await shallow.post('role:graph,add:rel,graph:number', {
      rel: 'lessthan',
      from: 'n' + from,
      to: 'n' + to,
    })
  }

  var out = await shallow.post('role:graph,tree:rel,graph:number', {
    rel: 'lessthan',
    from: 'n0',
    depth: 3,
  })
  assert.equal(out.c[0].t, 'n1')
  assert.equal(out.c[0].c, undefined)

  await shallow.close()
  await deep.close()
})

test('docs', async () => {
  var si = await seneca_instance({ graph: g0 }).ready()
  await new Promise(setImmediate)

  var valid = Seneca.valid
  var str = { graph: 'g', rel: 'r', from: 'f', to: 't' }

  // The rules that document the parameters are attached to the actions.
  function rules(pat) {
    var action = si.find(pat)
    assert.equal(typeof action.func.desc, 'string')
    assert.equal(typeof action.func.examples, 'object')
    assert.equal(typeof action.func.reply_desc, 'object')
    var shape = valid(valid.Open({ ...action.rules }))
    return {
      ok: (msg) => shape.valid({ ...msg }),
      apply: (msg) => shape({ ...msg }),
    }
  }

  var add = rules('role:graph,add:rel')
  assert.ok(add.ok(str))
  for (var name in str) {
    assert.ok(!add.ok({ ...str, [name]: undefined }))
    assert.ok(!add.ok({ ...str, [name]: '' }))
    assert.ok(!add.ok({ ...str, [name]: 1 }))
  }

  for (var pat of ['role:graph,list:rel', 'role:graph,tree:rel']) {
    var load = rules(pat)
    assert.ok(load.ok({ graph: 'g', rel: 'r' }))
    assert.ok(!load.ok({ graph: 'g' }))
    assert.ok(!load.ok({ rel: 'r' }))
    assert.ok(!load.ok({ ...str, from: 1 }))
    assert.ok(!load.ok({ ...str, to: 1 }))
    for (var side of ['from', 'to', 'both']) {
      assert.ok(load.ok({ ...str, entity: side }))
    }
    assert.ok(!load.ok({ ...str, entity: 'x' }))
  }

  var tree = rules('role:graph,tree:rel')
  assert.equal(tree.apply(str).depth, 1)
  assert.equal(tree.apply({ ...str, depth: 2 }).depth, 2)
  assert.ok(!tree.ok({ ...str, depth: 'x' }))

  await si.close()
})

function seneca_instance(plugin_options) {
  return Seneca().test().use('@seneca/entity').use(Plugin, plugin_options)
}
