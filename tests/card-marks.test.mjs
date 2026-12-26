import assert from "node:assert/strict";
import {test} from "node:test";

const {isOpenMap, rectOfMark} = await import("../scripts/card.mjs");

/** An element with a place on the screen and what lies in it. */
function element(left, {inside = [], size = 40} = {}) {
  const el = {inside, getBoundingClientRect: () => ({left, top: 0, width: size, height: size, right: left + size, bottom: size}),
    closest: () => null};
  el.contains = other => (other === el) || inside.some(child => child.contains(other));
  return el;
}

function page(marks, hit) {
  globalThis.window = {innerWidth: 1000, innerHeight: 800};
  globalThis.document = {querySelectorAll: selector => marks[/~="(.+)"/.exec(selector)[1]] ?? [], elementFromPoint: () => hit};
}

test("a step rings what a game system has marked for it, the button before the box around it", () => {
  const button = element(100);
  const box = element(90, {inside: [button], size: 200});
  page({fiEnd: [box, button], fiTurn: [box]}, button);
  assert.equal(rectOfMark("fiEnd").left, 100);
  assert.equal(rectOfMark("fiTurn").left, 90);
  assert.equal(rectOfMark("fiInitiative"), null);
});

test("nothing is ringed under another window or outside the screen", () => {
  page({fiEnd: [element(100)]}, element(80));
  assert.equal(rectOfMark("fiEnd"), null);
  const away = element(2000);
  page({fiEnd: [away]}, away);
  assert.equal(rectOfMark("fiEnd"), null);
});

test("a token under the toolbar or a window is not on the open map", () => {
  const rect = {left: 10, top: 10, width: 100, height: 100};
  const layer = (name, card = false) => ({closest: () => (card ? {} : null), matches: selector => selector === name});
  const under = (...layers) => { globalThis.document = {elementsFromPoint: (x, y) => ((x === 60) && (y === 60) ? layers : [])}; };
  under(layer("canvas"));
  assert.equal(isOpenMap(rect), true);
  under(layer("div", true), layer("canvas"));
  assert.equal(isOpenMap(rect), true);
  under(layer("button"), layer("canvas"));
  assert.equal(isOpenMap(rect), false);
  under();
  assert.equal(isOpenMap(rect), false);
});
